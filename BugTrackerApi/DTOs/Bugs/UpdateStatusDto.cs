namespace BugTrackerApi.DTOs.Bugs
{
    public class UpdateStatusDto
    {
        public string NewStatus { get; set; } = string.Empty; // Open, InProgress, Resolved, Closed
        public string? Note { get; set; }
    }
}