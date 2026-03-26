namespace BugTrackerApi.DTOs.Dashboard
{
    public class DashboardStatsDto
    {
        public int TotalBugs { get; set; }
        public int TotalProjects { get; set; }
        public int TotalUsers { get; set; }

        public BugStatusStatsDto BugsByStatus { get; set; } = new();
        public BugPriorityStatsDto BugsByPriority { get; set; } = new();

        public List<DeveloperWorkloadDto> DeveloperWorkload { get; set; } = new();
        public List<RecentBugDto> RecentBugs { get; set; } = new();
    }

    public class BugStatusStatsDto
    {
        public int Open { get; set; }
        public int InProgress { get; set; }
        public int Resolved { get; set; }
        public int Closed { get; set; }
    }

    public class BugPriorityStatsDto
    {
        public int Low { get; set; }
        public int Medium { get; set; }
        public int High { get; set; }
        public int Critical { get; set; }
    }

    public class DeveloperWorkloadDto
    {
        public int DeveloperId { get; set; }
        public string DeveloperUsername { get; set; } = string.Empty;
        public int AssignedBugs { get; set; }
        public int ResolvedBugs { get; set; }
        public int PendingBugs { get; set; }
    }

    public class RecentBugDto
    {
        public int Id { get; set; }
        public string Title { get; set; } = string.Empty;
        public string Status { get; set; } = string.Empty;
        public string Priority { get; set; } = string.Empty;
        public string ReportedByUsername { get; set; } = string.Empty;
        public string ProjectName { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; }
    }
}