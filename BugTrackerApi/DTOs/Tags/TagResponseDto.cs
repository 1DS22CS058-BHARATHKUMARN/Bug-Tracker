namespace BugTrackerApi.DTOs.Tags
{
    public class TagResponseDto
    {
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public string ColorCode { get; set; } = "#000000";
    }
}