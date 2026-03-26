namespace BugTrackerApi.DTOs.Bugs
{
    public class BugResponseDto
    {
        public int Id { get; set; }
        public string Title { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public string Priority { get; set; } = string.Empty;
        public string Status { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; }
        public DateTime UpdatedAt { get; set; }

        public int ProjectId { get; set; }
        public string ProjectName { get; set; } = string.Empty;

        public int ReportedById { get; set; }
        public string ReportedByUsername { get; set; } = string.Empty;

        public int? AssignedToId { get; set; }
        public string? AssignedToUsername { get; set; }

        public int CommentCount { get; set; }
        //public List<string> Tags { get; set; } = new();
        public List<BugStatusHistoryDto> StatusHistory { get; set; } = new();
        public List<BugTagDto> Tags { get; set; } = new();
    }
}