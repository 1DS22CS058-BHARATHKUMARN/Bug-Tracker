namespace BugTrackerApi.Models
{
    public class Tag
    {
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public string ColorCode { get; set; } = "#000000";

        // Navigation
        public ICollection<BugTag> BugTags { get; set; } = new List<BugTag>();
    }
}