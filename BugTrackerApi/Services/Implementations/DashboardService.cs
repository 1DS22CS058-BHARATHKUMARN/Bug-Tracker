using BugTrackerApi.Data;
using BugTrackerApi.DTOs.Dashboard;
using BugTrackerApi.Services.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace BugTrackerApi.Services.Implementations
{
    public class DashboardService : IDashboardService
    {
        private readonly AppDbContext _context;

        public DashboardService(AppDbContext context)
        {
            _context = context;
        }

        public async Task<DashboardStatsDto> GetStatsAsync(int userId, string role)
        {
            // Base bug query — scoped by role
            var bugsQuery = _context.Bugs
                .Include(b => b.ReportedBy)
                .Include(b => b.Project)   // ? Fix 2: Include Project
                .AsQueryable();

            if (role == "Developer")
                bugsQuery = bugsQuery.Where(b => b.AssignedToId == userId);
            else if (role == "Reporter")
                bugsQuery = bugsQuery.Where(b => b.ReportedById == userId);
            // Admin sees all

            var bugs = await bugsQuery.ToListAsync();

            // Total counts — Admin only sees full picture
            var totalProjects = role == "Admin"
                ? await _context.Projects.CountAsync()
                : await _context.Projects
                    .Where(p => p.Members.Any(m => m.UserId == userId))
                    .CountAsync();

            var totalUsers = role == "Admin"
                ? await _context.Users.CountAsync()
                : 0;

            // Bugs by status
            var bugsByStatus = new BugStatusStatsDto
            {
                Open = bugs.Count(b => b.Status == "Open"),
                InProgress = bugs.Count(b => b.Status == "InProgress"),
                Resolved = bugs.Count(b => b.Status == "Resolved"),
                Closed = bugs.Count(b => b.Status == "Closed")
            };

            // Bugs by priority
            var bugsByPriority = new BugPriorityStatsDto
            {
                Low = bugs.Count(b => b.Priority == "Low"),
                Medium = bugs.Count(b => b.Priority == "Medium"),
                High = bugs.Count(b => b.Priority == "High"),
                Critical = bugs.Count(b => b.Priority == "Critical")
            };

            // Developer workload
            List<DeveloperWorkloadDto> developerWorkload = new();

            if (role == "Admin" || role == "Developer")
            {
                var developersQuery = _context.Users
                    .Where(u => u.Role == "Developer");

                if (role == "Developer")
                    developersQuery = developersQuery.Where(u => u.Id == userId);

                var developers = await developersQuery.ToListAsync();

                foreach (var dev in developers)
                {
                    var assignedBugs = await _context.Bugs
                        .Where(b => b.AssignedToId == dev.Id)
                        .ToListAsync();

                    developerWorkload.Add(new DeveloperWorkloadDto
                    {
                        DeveloperId = dev.Id,
                        DeveloperUsername = dev.Username,
                        AssignedBugs = assignedBugs.Count,
                        ResolvedBugs = assignedBugs.Count(b => b.Status == "Resolved" || b.Status == "Closed"),
                        PendingBugs = assignedBugs.Count(b => b.Status == "Open" || b.Status == "InProgress")
                    });
                }
            }

            // Recent bugs — last 10, scoped by role
            var recentBugs = bugs
                .OrderByDescending(b => b.CreatedAt)
                .Take(10)
                .Select(b => new RecentBugDto
                {
                    Id = b.Id,
                    Title = b.Title,
                    Status = b.Status,
                    Priority = b.Priority,
                    ReportedByUsername = b.ReportedBy?.Username ?? string.Empty,
                    ProjectName = b.Project?.Name ?? string.Empty,  // ? Fix 2: Map ProjectName
                    CreatedAt = b.CreatedAt
                })
                .ToList();

            return new DashboardStatsDto
            {
                TotalBugs = bugs.Count,
                TotalProjects = totalProjects,
                TotalUsers = totalUsers,
                BugsByStatus = bugsByStatus,
                BugsByPriority = bugsByPriority,
                DeveloperWorkload = developerWorkload,
                RecentBugs = recentBugs
            };
        }
    }
}