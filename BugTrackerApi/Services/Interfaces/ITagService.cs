using BugTrackerApi.DTOs.Tags;

namespace BugTrackerApi.Services.Interfaces
{
    public interface ITagService
    {
        Task<ServiceResult<List<TagResponseDto>>> GetAllTagsAsync();
        Task<ServiceResult<TagResponseDto>> CreateTagAsync(CreateTagDto dto);
        Task<ServiceResult<bool>> AssignTagAsync(int bugId, int tagId);
        Task<ServiceResult<bool>> RemoveTagAsync(int bugId, int tagId);
    }
}