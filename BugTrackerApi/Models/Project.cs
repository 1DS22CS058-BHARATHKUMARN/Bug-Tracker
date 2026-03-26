namespace BugTrackerApi.Models
{
    public class Project
    {
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public bool IsActive { get; set; } = true;
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        public int CreatedById { get; set; }
        public User CreatedBy { get; set; } = null!;

        // Navigation
        public ICollection<ProjectMember> Members { get; set; } = new List<ProjectMember>();
        public ICollection<Bug> Bugs { get; set; } = new List<Bug>();
    }
}