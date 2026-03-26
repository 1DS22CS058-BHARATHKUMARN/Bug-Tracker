using BugTrackerApi.DTOs.Notifications;

namespace BugTrackerApi.Services.Interfaces
{
    public interface INotificationService
    {
        // Core notification creator — used internally by other services
        Task CreateNotificationAsync(int userId, string message, string type, int? bugId = null);

        // Called when a bug is assigned
        Task NotifyBugAssignedAsync(int bugId, int assignedToId, string assignedByUsername);

        // Called when bug status changes
        Task NotifyStatusChangedAsync(int bugId, string oldStatus, string newStatus, int changedByUserId);

        // Called when a comment is added
        Task NotifyCommentAddedAsync(int bugId, int commentedByUserId);

        // Get all notifications for the logged in user
        Task<ServiceResult<List<NotificationResponseDto>>> GetMyNotificationsAsync(int userId);

        // Mark a single notification as read
        Task<ServiceResult<bool>> MarkAsReadAsync(int notificationId, int userId);

        // Mark all notifications as read
        Task<ServiceResult<bool>> MarkAllAsReadAsync(int userId);

        // Get unread count
        Task<ServiceResult<int>> GetUnreadCountAsync(int userId);
        Task NotifyBugReportedAsync(int bugId, int reportedByUserId);

    }
}