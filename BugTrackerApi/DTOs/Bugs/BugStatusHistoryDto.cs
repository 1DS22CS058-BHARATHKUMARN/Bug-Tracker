namespace BugTrackerApi.DTOs.Bugs
{
    public class BugStatusHistoryDto
    {
        public int Id { get; set; }
        public string OldStatus { get; set; } = string.Empty;
        public string NewStatus { get; set; } = string.Empty;
        public string? Note { get; set; }
        public string ChangedByUsername { get; set; } = string.Empty;
        public DateTime ChangedAt { get; set; }
    }
}