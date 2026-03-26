namespace BugTrackerApi.Models
{
    public class Comment
    {
        public int Id { get; set; }
        public string CommentText { get; set; } = string.Empty;
        public bool IsEdited { get; set; } = false;

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        public int BugId { get; set; }
        public Bug Bug { get; set; } = null!;

        public int UserId { get; set; }
        public User User { get; set; } = null!;
    }
}