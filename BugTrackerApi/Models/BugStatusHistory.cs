namespace BugTrackerApi.Models
{
    public class BugStatusHistory
    {
        public int Id { get; set; }

        public int BugId { get; set; }
        public Bug Bug { get; set; } = null!;

        public int ChangedById { get; set; }
        public User ChangedBy { get; set; } = null!;

        public string OldStatus { get; set; } = string.Empty;
        public string NewStatus { get; set; } = string.Empty;
        public string? Note { get; set; }

        public DateTime ChangedAt { get; set; } = DateTime.UtcNow;
    }
}