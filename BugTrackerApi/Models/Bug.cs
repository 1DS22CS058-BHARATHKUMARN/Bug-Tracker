namespace BugTrackerApi.Models
{
    public class Bug
    {
        public int Id { get; set; }
        public string Title { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;

        public string Priority { get; set; } = "Medium"; // Low, Medium, High, Critical
        public string Status { get; set; } = "Open";     // Open, InProgress, Resolved, Closed

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

        public int ProjectId { get; set; }
        public Project Project { get; set; } = null!;

        public int ReportedById { get; set; }
        public User ReportedBy { get; set; } = null!;

        public int? AssignedToId { get; set; }
        public User? AssignedTo { get; set; }

        // Navigation
        public ICollection<Comment> Comments { get; set; } = new List<Comment>();
        public ICollection<BugStatusHistory> StatusHistory { get; set; } = new List<BugStatusHistory>();
        public ICollection<BugTag> BugTags { get; set; } = new List<BugTag>();
    }
}