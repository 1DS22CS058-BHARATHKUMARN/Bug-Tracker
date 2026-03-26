using BugTrackerApi.Data;
using BugTrackerApi.DTOs.Projects;
using BugTrackerApi.Helpers;
using BugTrackerApi.Models;
using BugTrackerApi.Services.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace BugTrackerApi.Services.Implementations
{
    public class ProjectService : IProjectService
    {
        private readonly AppDbContext _context;

        public ProjectService(AppDbContext context)
        {
            _context = context;
        }

        public async Task<PagedResult<ProjectResponseDto>> GetAllAsync(
            int userId, string role,
            int pageNumber, int pageSize,
            string? sortBy, string? sortOrder,
            string? search)
        {
            // Clamp pageSize to a max of 100
            pageSize = Math.Min(pageSize, 100);

            var query = _context.Projects
                .Include(p => p.CreatedBy)
                .Include(p => p.Members)
                .Include(p => p.Bugs)
                .AsQueryable();

            // Role-based filtering
            if (role != "Admin")
                query = query.Where(p => p.Members.Any(m => m.UserId == userId));

            // Search filter
            if (!string.IsNullOrEmpty(search))
                query = query.Where(p =>
                    p.Name.Contains(search) ||
                    p.Description.Contains(search));

            // Sorting
            bool ascending = sortOrder?.ToLower() != "desc";

            query = sortBy switch
            {
                "Name" => ascending ? query.OrderBy(p => p.Name) : query.OrderByDescending(p => p.Name),
                "IsActive" => ascending ? query.OrderBy(p => p.IsActive) : query.OrderByDescending(p => p.IsActive),
                _ => ascending ? query.OrderBy(p => p.CreatedAt) : query.OrderByDescending(p => p.CreatedAt)
            };

            // Total count before pagination
            var totalCount = await query.CountAsync();

            // Pagination
            var projects = await query
                .Skip((pageNumber - 1) * pageSize)
                .Take(pageSize)
                .ToListAsync();

            return new PagedResult<ProjectResponseDto>
            {
                TotalCount = totalCount,
                PageNumber = pageNumber,
                PageSize = pageSize,
                Items = projects.Select(p => new ProjectResponseDto
                {
                    Id = p.Id,
                    Name = p.Name,
                    Description = p.Description,
                    IsActive = p.IsActive,
                    CreatedAt = p.CreatedAt,
                    CreatedByUsername = p.CreatedBy.Username,
                    TotalBugs = p.Bugs.Count,
                    OpenBugs = p.Bugs.Count(b => b.Status == "Open"),
                    MemberCount = p.Members.Count
                }).ToList()
            };
        }

        public async Task<(bool Success, string? Error, bool Forbidden, object? Data)> GetByIdAsync(
            int id, int userId, string role)
        {
            var project = await _context.Projects
                .Include(p => p.CreatedBy)
                .Include(p => p.Members).ThenInclude(m => m.User)
                .Include(p => p.Bugs)
                .FirstOrDefaultAsync(p => p.Id == id);

            if (project == null)
                return (false, "Project not found.", false, null);

            if (role != "Admin" && !project.Members.Any(m => m.UserId == userId))
                return (false, null, true, null);

            var data = new
            {
                Id = project.Id,
                Name = project.Name,
                Description = project.Description,
                IsActive = project.IsActive,
                CreatedAt = project.CreatedAt,
                CreatedByUsername = project.CreatedBy.Username,
                TotalBugs = project.Bugs.Count,
                OpenBugs = project.Bugs.Count(b => b.Status == "Open"),
                Members = project.Members.Select(m => new ProjectMemberResponseDto
                {
                    Id = m.Id,
                    UserId = m.UserId,
                    Username = m.User.Username,
                    Email = m.User.Email,
                    Role = m.Role,
                    JoinedAt = m.JoinedAt
                })
            };

            return (true, null, false, data);
        }

        public async Task<(bool Success, string? Error, ProjectResponseDto? Data)> CreateAsync(
            CreateProjectDto dto, int userId)
        {
            var project = new Project
            {
                Name = dto.Name,
                Description = dto.Description,
                CreatedById = userId
            };

            _context.Projects.Add(project);
            await _context.SaveChangesAsync();

            var creator = await _context.Users.FindAsync(userId);

            return (true, null, new ProjectResponseDto
            {
                Id = project.Id,
                Name = project.Name,
                Description = project.Description,
                IsActive = project.IsActive,
                CreatedAt = project.CreatedAt,
                CreatedByUsername = creator!.Username,
                TotalBugs = 0,
                OpenBugs = 0,
                MemberCount = 0
            });
        }

        public async Task<(bool Success, string? Error)> UpdateAsync(int id, UpdateProjectDto dto)
        {
            var project = await _context.Projects.FindAsync(id);
            if (project == null)
                return (false, "Project not found.");

            project.Name = dto.Name;
            project.Description = dto.Description;
            project.IsActive = dto.IsActive;

            await _context.SaveChangesAsync();

            return (true, null);
        }

        public async Task<(bool Success, string? Error)> DeleteAsync(int id)
        {
            var project = await _context.Projects.FindAsync(id);
            if (project == null)
                return (false, "Project not found.");

            _context.Projects.Remove(project);
            await _context.SaveChangesAsync();

            return (true, null);
        }

        public async Task<(bool Success, string? Error)> AddMemberAsync(int projectId, AddMemberDto dto)
        {
            var project = await _context.Projects.FindAsync(projectId);
            if (project == null)
                return (false, "Project not found.");

            var user = await _context.Users.FindAsync(dto.UserId);
            if (user == null)
                return (false, "User not found.");

            var alreadyMember = await _context.ProjectMembers
                .AnyAsync(m => m.ProjectId == projectId && m.UserId == dto.UserId);

            if (alreadyMember)
                return (false, "User is already a member of this project.");

            var member = new ProjectMember
            {
                ProjectId = projectId,
                UserId = dto.UserId,
                Role = dto.Role
            };

            _context.ProjectMembers.Add(member);
            await _context.SaveChangesAsync();

            return (true, null);
        }

        public async Task<(bool Success, string? Error)> RemoveMemberAsync(int projectId, int userId)
        {
            var member = await _context.ProjectMembers
                .FirstOrDefaultAsync(m => m.ProjectId == projectId && m.UserId == userId);

            if (member == null)
                return (false, "Member not found in this project.");

            _context.ProjectMembers.Remove(member);
            await _context.SaveChangesAsync();

            return (true, null);
        }

        public async Task<(bool Success, string? Error, IEnumerable<ProjectMemberResponseDto>? Data)> GetMembersAsync(
            int projectId)
        {
            var project = await _context.Projects.FindAsync(projectId);
            if (project == null)
                return (false, "Project not found.", null);

            var members = await _context.ProjectMembers
                .Where(m => m.ProjectId == projectId)
                .Include(m => m.User)
                .Select(m => new ProjectMemberResponseDto
                {
                    Id = m.Id,
                    UserId = m.UserId,
                    Username = m.User.Username,
                    Email = m.User.Email,
                    Role = m.Role,
                    JoinedAt = m.JoinedAt
                })
                .ToListAsync();

            return (true, null, members);
        }
    }
}