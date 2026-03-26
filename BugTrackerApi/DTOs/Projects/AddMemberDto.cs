namespace BugTrackerApi.DTOs.Projects
{
    public class AddMemberDto
    {
        public int UserId { get; set; }
        public string Role { get; set; } = "Developer"; // Developer or Reporter
    }
}