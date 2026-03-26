namespace BugTrackerApi.DTOs.Tags
{
    public class CreateTagDto
    {
        public string Name { get; set; } = string.Empty;
        public string ColorCode { get; set; } = "#000000";
    }
}