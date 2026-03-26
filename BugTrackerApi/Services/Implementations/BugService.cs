using BugTrackerApi.Data;
using BugTrackerApi.DTOs.Bugs;
using BugTrackerApi.Helpers;
using BugTrackerApi.Models;
using BugTrackerApi.Services.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace BugTrackerApi.Services.Implementations
{
    public class BugService : IBugService
    {
        private readonly AppDbContext _context;
        private readonly INotificationService _notificationService;

        public BugService(AppDbContext context, INotificationService notificationService)
        {
            _context = context;
            _notificationService = notificationService;
        }

        // Shared mapper
        private BugResponseDto MapToDto(Bug bug)
        {
            return new BugResponseDto
            {
                Id = bug.Id,
                Title = bug.Title,
                Description = bug.Description,
                Priority = bug.Priority,
                Status = bug.Status,
                CreatedAt = bug.CreatedAt,
                UpdatedAt = bug.UpdatedAt,
                ProjectId = bug.ProjectId,
                ProjectName = bug.Project?.Name ?? string.Empty,
                ReportedById = bug.ReportedById,
                ReportedByUsername = bug.ReportedBy?.Username ?? string.Empty,
                AssignedToId = bug.AssignedToId,
                AssignedToUsername = bug.AssignedTo?.Username,
                CommentCount = bug.Comments?.Count ?? 0,
                // Change Tags mapping in MapToDto:
                Tags = bug.BugTags?.Select(bt => new BugTagDto
                {
                    Id = bt.Tag.Id,
                    Name = bt.Tag.Name
                }).ToList() ?? new(),
                StatusHistory = bug.StatusHistory?.Select(h => new BugStatusHistoryDto
                {
                    Id = h.Id,
                    OldStatus = h.OldStatus,
                    NewStatus = h.NewStatus,
                    Note = h.Note,
                    ChangedByUsername = h.ChangedBy?.Username ?? string.Empty,
                    ChangedAt = h.ChangedAt
                }).OrderByDescending(h => h.ChangedAt).ToList() ?? new()
            };
        }

        public async Task<PagedResult<BugResponseDto>> GetAllAsync(
            int userId, string role,
            int? projectId, string? status, string? priority, int? assignedToId,
            int pageNumber, int pageSize,
            string? sortBy, string? sortOrder,
            string? search,
            DateTime? createdFrom, DateTime? createdTo)
        {
            // Clamp pageSize to a max of 100
            pageSize = Math.Min(pageSize, 100);

            var query = _context.Bugs
                .Include(b => b.Project)
                .Include(b => b.ReportedBy)
                .Include(b => b.AssignedTo)
                .Include(b => b.Comments)
                .Include(b => b.BugTags).ThenInclude(bt => bt.Tag)
                .Include(b => b.StatusHistory).ThenInclude(h => h.ChangedBy)
                .AsQueryable();

            // Role-based filtering
            if (role == "Developer")
                query = query.Where(b => b.AssignedToId == userId);
            else if (role == "Reporter")
                query = query.Where(b => b.ReportedById == userId);

            // Existing filters
            if (projectId.HasValue)
                query = query.Where(b => b.ProjectId == projectId.Value);

            if (!string.IsNullOrEmpty(status))
                query = query.Where(b => b.Status == status);

            if (!string.IsNullOrEmpty(priority))
                query = query.Where(b => b.Priority == priority);

            if (assignedToId.HasValue)
                query = query.Where(b => b.AssignedToId == assignedToId.Value);

            // Search filter
            if (!string.IsNullOrEmpty(search))
                query = query.Where(b =>
                    b.Title.Contains(search) ||
                    b.Description.Contains(search));

            // Date range filter
            if (createdFrom.HasValue)
                query = query.Where(b => b.CreatedAt >= createdFrom.Value);

            if (createdTo.HasValue)
                query = query.Where(b => b.CreatedAt <= createdTo.Value);

            // Sorting
            bool ascending = sortOrder?.ToLower() != "desc";

            query = sortBy switch
            {
                "Title" => ascending ? query.OrderBy(b => b.Title) : query.OrderByDescending(b => b.Title),
                "Status" => ascending ? query.OrderBy(b => b.Status) : query.OrderByDescending(b => b.Status),
                "Priority" => ascending ? query.OrderBy(b => b.Priority) : query.OrderByDescending(b => b.Priority),
                _ => ascending ? query.OrderBy(b => b.CreatedAt) : query.OrderByDescending(b => b.CreatedAt)
            };

            // Total count before pagination
            var totalCount = await query.CountAsync();

            // Pagination
            var items = await query
                .Skip((pageNumber - 1) * pageSize)
                .Take(pageSize)
                .ToListAsync();

            return new PagedResult<BugResponseDto>
            {
                TotalCount = totalCount,
                PageNumber = pageNumber,
                PageSize = pageSize,
                Items = items.Select(MapToDto).ToList()
            };
        }

        public async Task<(bool Success, string? Error, bool Forbidden, BugResponseDto? Data)> GetByIdAsync(
            int id, int userId, string role)
        {
            var bug = await _context.Bugs
                .Include(b => b.Project)
                .Include(b => b.ReportedBy)
                .Include(b => b.AssignedTo)
                .Include(b => b.Comments).ThenInclude(c => c.User)
                .Include(b => b.BugTags).ThenInclude(bt => bt.Tag)
                .Include(b => b.StatusHistory).ThenInclude(h => h.ChangedBy)
                .FirstOrDefaultAsync(b => b.Id == id);

            if (bug == null)
                return (false, "Bug not found.", false, null);

            if (role == "Developer" && bug.AssignedToId != userId)
                return (false, null, true, null);

            if (role == "Reporter" && bug.ReportedById != userId)
                return (false, null, true, null);

            return (true, null, false, MapToDto(bug));
        }

        public async Task<(bool Success, string? Error, BugResponseDto? Data)> CreateAsync(
            CreateBugDto dto, int userId)
        {
            var allowedPriorities = new[] { "Low", "Medium", "High", "Critical" };
            if (!allowedPriorities.Contains(dto.Priority))
                return (false, "Invalid priority. Use Low, Medium, High or Critical.", null);

            var project = await _context.Projects.FindAsync(dto.ProjectId);
            if (project == null)
                return (false, "Project not found.", null);

            var bug = new Bug
            {
                Title = dto.Title,
                Description = dto.Description,
                Priority = dto.Priority,
                Status = "Open",
                ProjectId = dto.ProjectId,
                ReportedById = userId
            };

            _context.Bugs.Add(bug);
            await _context.SaveChangesAsync();

            var history = new BugStatusHistory
            {
                BugId = bug.Id,
                ChangedById = userId,
                OldStatus = "",
                NewStatus = "Open",
                Note = "Bug reported",
                ChangedAt = DateTime.UtcNow
            };

            _context.BugStatusHistories.Add(history);
            await _context.SaveChangesAsync();

            // ? Notify all admins that a new bug has been reported
            await _notificationService.NotifyBugReportedAsync(bug.Id, userId);

            var created = await _context.Bugs
                .Include(b => b.Project)
                .Include(b => b.ReportedBy)
                .Include(b => b.AssignedTo)
                .Include(b => b.Comments)
                .Include(b => b.BugTags).ThenInclude(bt => bt.Tag)
                .Include(b => b.StatusHistory).ThenInclude(h => h.ChangedBy)
                .FirstOrDefaultAsync(b => b.Id == bug.Id);

            return (true, null, MapToDto(created!));
        }

        public async Task<(bool Success, string? Error, bool Forbidden)> UpdateAsync(
            int id, UpdateBugDto dto, int userId, string role)
        {
            var bug = await _context.Bugs.FindAsync(id);
            if (bug == null)
                return (false, "Bug not found.", false);

            if (role == "Reporter" && bug.ReportedById != userId)
                return (false, null, true);

            if (role == "Developer")
                return (false, null, true);

            var allowedPriorities = new[] { "Low", "Medium", "High", "Critical" };
            if (!allowedPriorities.Contains(dto.Priority))
                return (false, "Invalid priority.", false);

            bug.Title = dto.Title;
            bug.Description = dto.Description;
            bug.Priority = dto.Priority;
            bug.UpdatedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();

            return (true, null, false);
        }

        public async Task<(bool Success, string? Error)> DeleteAsync(int id)
        {
            var bug = await _context.Bugs.FindAsync(id);
            if (bug == null)
                return (false, "Bug not found.");

            _context.Bugs.Remove(bug);
            await _context.SaveChangesAsync();

            return (true, null);
        }

        public async Task<(bool Success, string? Error, bool Forbidden)> UpdateStatusAsync(
            int id, UpdateStatusDto dto, int userId, string role)
        {
            var bug = await _context.Bugs.FindAsync(id);
            if (bug == null)
                return (false, "Bug not found.", false);

            if (role == "Developer" && bug.AssignedToId != userId)
                return (false, null, true);

            var allowedStatuses = new[] { "Open", "InProgress", "Resolved", "Closed" };
            if (!allowedStatuses.Contains(dto.NewStatus))
                return (false, "Invalid status. Use Open, InProgress, Resolved or Closed.", false);

            var allowedTransitions = new Dictionary<string, string[]>
            {
                { "Open",       new[] { "InProgress", "Closed" } },
                { "InProgress", new[] { "Resolved", "Open" } },
                { "Resolved",   new[] { "Closed", "Open" } },
                { "Closed",     new[] { "Open" } }
            };

            if (!allowedTransitions[bug.Status].Contains(dto.NewStatus))
                return (false, $"Cannot move from {bug.Status} to {dto.NewStatus}.", false);

            var oldStatus = bug.Status;

            var history = new BugStatusHistory
            {
                BugId = bug.Id,
                ChangedById = userId,
                OldStatus = oldStatus,
                NewStatus = dto.NewStatus,
                Note = dto.Note,
                ChangedAt = DateTime.UtcNow
            };

            _context.BugStatusHistories.Add(history);

            bug.Status = dto.NewStatus;
            bug.UpdatedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();

            await _notificationService.NotifyStatusChangedAsync(id, oldStatus, dto.NewStatus, userId);

            return (true, null, false);
        }

        public async Task<(bool Success, string? Error, bool Forbidden)> AssignAsync(
            int id, AssignBugDto dto, int assignerId)
        {
            var bug = await _context.Bugs.FindAsync(id);
            if (bug == null)
                return (false, "Bug not found.", false);

            if (dto.AssignedToId.HasValue)
            {
                var developer = await _context.Users.FindAsync(dto.AssignedToId.Value);
                if (developer == null)
                    return (false, "Developer not found.", false);

                if (developer.Role != "Developer")
                    return (false, "You can only assign bugs to Developers.", false);

                bug.AssignedToId = dto.AssignedToId;
                bug.UpdatedAt = DateTime.UtcNow;

                await _context.SaveChangesAsync();

                var assigner = await _context.Users.FindAsync(assignerId);
                await _notificationService.NotifyBugAssignedAsync(id, dto.AssignedToId.Value, assigner!.Username);
            }
            else
            {
                bug.AssignedToId = null;
                bug.UpdatedAt = DateTime.UtcNow;
                await _context.SaveChangesAsync();
            }

            return (true, null, false);
        }

        public async Task<(bool Success, string? Error, IEnumerable<BugStatusHistoryDto>? Data)> GetHistoryAsync(int id)
        {
            var bug = await _context.Bugs.FindAsync(id);
            if (bug == null)
                return (false, "Bug not found.", null);

            var history = await _context.BugStatusHistories
                .Where(h => h.BugId == id)
                .Include(h => h.ChangedBy)
                .OrderByDescending(h => h.ChangedAt)
                .Select(h => new BugStatusHistoryDto
                {
                    Id = h.Id,
                    OldStatus = h.OldStatus,
                    NewStatus = h.NewStatus,
                    Note = h.Note,
                    ChangedByUsername = h.ChangedBy.Username,
                    ChangedAt = h.ChangedAt
                })
                .ToListAsync();

            return (true, null, history);
        }
    }
}