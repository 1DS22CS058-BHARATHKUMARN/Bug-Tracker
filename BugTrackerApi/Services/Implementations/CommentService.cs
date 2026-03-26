using BugTrackerApi.Data;
using BugTrackerApi.DTOs.Comments;
using BugTrackerApi.Models;
using BugTrackerApi.Services.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace BugTrackerApi.Services.Implementations
{
    public class CommentService : ICommentService
    {
        private readonly AppDbContext _context;
        private readonly INotificationService _notificationService;

        public CommentService(AppDbContext context, INotificationService notificationService)
        {
            _context = context;
            _notificationService = notificationService;
        }

        public async Task<ServiceResult<CommentResponseDto>> AddCommentAsync(
            int bugId, CreateCommentDto dto, int userId, string role)
        {
            var bug = await _context.Bugs.FirstOrDefaultAsync(b => b.Id == bugId);
            if (bug == null)
                return ServiceResult<CommentResponseDto>.Fail("Bug not found.", 404);

            if (role == "Developer" && bug.AssignedToId != userId)
                return ServiceResult<CommentResponseDto>.Fail("Access denied.", 403);

            if (role == "Reporter" && bug.ReportedById != userId)
                return ServiceResult<CommentResponseDto>.Fail("Access denied.", 403);

            var comment = new Comment
            {
                CommentText = dto.Content,   // Fix: dto.Content instead of dto.CommentText
                BugId = bugId,
                UserId = userId,
                CreatedAt = DateTime.UtcNow
            };

            _context.Comments.Add(comment);
            await _context.SaveChangesAsync();

            await _notificationService.NotifyCommentAddedAsync(bugId, userId);

            var user = await _context.Users.FindAsync(userId);

            return ServiceResult<CommentResponseDto>.Ok(new CommentResponseDto
            {
                Id = comment.Id,
                Content = comment.CommentText,       // Fix: renamed field
                AuthorName = user!.Username,          // Fix: renamed field
                AuthorId = userId,                    // Fix: added missing field
                CreatedAt = comment.CreatedAt,
                IsEdited = comment.IsEdited
            });
        }

        public async Task<ServiceResult<CommentResponseDto>> UpdateCommentAsync(
            int commentId, UpdateCommentDto dto, int userId, string role)
        {
            var comment = await _context.Comments
                .Include(c => c.User)
                .FirstOrDefaultAsync(c => c.Id == commentId);

            if (comment == null)
                return ServiceResult<CommentResponseDto>.Fail("Comment not found.", 404);

            if (comment.UserId != userId && role != "Admin")
                return ServiceResult<CommentResponseDto>.Fail("Access denied.", 403);

            comment.CommentText = dto.Content;   // Fix: dto.Content instead of dto.CommentText
            comment.IsEdited = true;

            await _context.SaveChangesAsync();

            return ServiceResult<CommentResponseDto>.Ok(new CommentResponseDto
            {
                Id = comment.Id,
                Content = comment.CommentText,        // Fix: renamed field
                AuthorName = comment.User.Username,   // Fix: renamed field
                AuthorId = comment.UserId,            // Fix: added missing field
                CreatedAt = comment.CreatedAt,
                IsEdited = comment.IsEdited
            });
        }

        public async Task<ServiceResult<bool>> DeleteCommentAsync(
            int commentId, int userId, string role)
        {
            var comment = await _context.Comments.FindAsync(commentId);
            if (comment == null)
                return ServiceResult<bool>.Fail("Comment not found.", 404);

            if (comment.UserId != userId && role != "Admin")
                return ServiceResult<bool>.Fail("Access denied.", 403);

            _context.Comments.Remove(comment);
            await _context.SaveChangesAsync();

            return ServiceResult<bool>.Ok(true);
        }

        public async Task<ServiceResult<List<CommentResponseDto>>> GetCommentsByBugIdAsync(int bugId)
        {
            var bug = await _context.Bugs.FindAsync(bugId);
            if (bug == null)
                return ServiceResult<List<CommentResponseDto>>.Fail("Bug not found.", 404);

            var comments = await _context.Comments
                .Where(c => c.BugId == bugId)
                .Include(c => c.User)
                .OrderByDescending(c => c.CreatedAt)
                .Select(c => new CommentResponseDto
                {
                    Id = c.Id,
                    Content = c.CommentText,      // Fix: renamed field
                    AuthorName = c.User.Username, // Fix: renamed field
                    AuthorId = c.UserId,          // Fix: added missing field
                    CreatedAt = c.CreatedAt,
                    IsEdited = c.IsEdited
                })
                .ToListAsync();

            return ServiceResult<List<CommentResponseDto>>.Ok(comments);
        }
    }
}