using BugTrackerApi.DTOs.Comments;

namespace BugTrackerApi.Services.Interfaces
{
    public interface ICommentService
    {
        Task<ServiceResult<CommentResponseDto>> AddCommentAsync(int bugId, CreateCommentDto dto, int userId, string role);
        Task<ServiceResult<CommentResponseDto>> UpdateCommentAsync(int commentId, UpdateCommentDto dto, int userId, string role);
        Task<ServiceResult<bool>> DeleteCommentAsync(int commentId, int userId, string role);
        Task<ServiceResult<List<CommentResponseDto>>> GetCommentsByBugIdAsync(int bugId);
    }
}