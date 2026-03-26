using System.ComponentModel.DataAnnotations;

namespace BugTrackerApi.DTOs.Bugs
{
    public class CreateBugDto
    {
        [Required(ErrorMessage = "Title is required.")]
        [MinLength(3, ErrorMessage = "Title must be at least 3 characters.")]
        [MaxLength(200, ErrorMessage = "Title cannot exceed 200 characters.")]
        public string Title { get; set; } = string.Empty;

        [Required(ErrorMessage = "Description is required.")]
        [MinLength(10, ErrorMessage = "Description must be at least 10 characters.")]
        public string Description { get; set; } = string.Empty;

        [Required(ErrorMessage = "Priority is required.")]
        [RegularExpression("^(Low|Medium|High|Critical)$",
            ErrorMessage = "Priority must be Low, Medium, High or Critical.")]
        public string Priority { get; set; } = "Medium";

        [Range(1, int.MaxValue, ErrorMessage = "A valid ProjectId is required.")]
        public int ProjectId { get; set; }
    }
}