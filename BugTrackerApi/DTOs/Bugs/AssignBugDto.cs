namespace BugTrackerApi.DTOs.Bugs
{
    public class AssignBugDto
    {
        public int? AssignedToId { get; set; } // null means unassign
    }
}