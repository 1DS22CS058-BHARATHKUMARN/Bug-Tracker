namespace BugTrackerApi.DTOs.Projects
{
    public class ProjectResponseDto
    {
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public bool IsActive { get; set; }
        public DateTime CreatedAt { get; set; }
        public string CreatedByUsername { get; set; } = string.Empty;
        public int TotalBugs { get; set; }
        public int OpenBugs { get; set; }
        public int MemberCount { get; set; }
    }
}