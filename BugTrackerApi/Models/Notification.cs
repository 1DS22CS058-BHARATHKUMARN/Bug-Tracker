namespace BugTrackerApi.Models
{
    public class Notification
    {
        public int Id { get; set; }
        public string Message { get; set; } = string.Empty;
        public bool IsRead { get; set; } = false;
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        // Who receives this notification
        public int UserId { get; set; }
        public User User { get; set; } = null!;

        // Which bug triggered it (optional)
        public int? BugId { get; set; }
        public Bug Bug { get; set; } = null!;

        public string Type { get; set; } = string.Empty;
        // Types: "BugAssigned", "StatusChanged", "CommentAdded"
    }
}