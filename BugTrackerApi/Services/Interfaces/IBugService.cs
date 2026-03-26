using BugTrackerApi.DTOs.Bugs;
using BugTrackerApi.Helpers;

namespace BugTrackerApi.Services.Interfaces
{
    public interface IBugService
    {
        Task<PagedResult<BugResponseDto>> GetAllAsync(
            int userId, string role,
            int? projectId, string? status, string? priority, int? assignedToId,
            int pageNumber, int pageSize,
            string? sortBy, string? sortOrder,
            string? search,
            DateTime? createdFrom, DateTime? createdTo);

        Task<(bool Success, string? Error, bool Forbidden, BugResponseDto? Data)> GetByIdAsync(int id, int userId, string role);
        Task<(bool Success, string? Error, BugResponseDto? Data)> CreateAsync(CreateBugDto dto, int userId);
        Task<(bool Success, string? Error, bool Forbidden)> UpdateAsync(int id, UpdateBugDto dto, int userId, string role);
        Task<(bool Success, string? Error)> DeleteAsync(int id);
        Task<(bool Success, string? Error, bool Forbidden)> UpdateStatusAsync(int id, UpdateStatusDto dto, int userId, string role);
        Task<(bool Success, string? Error, bool Forbidden)> AssignAsync(int id, AssignBugDto dto, int assignerId);
        Task<(bool Success, string? Error, IEnumerable<BugStatusHistoryDto>? Data)> GetHistoryAsync(int id);
    }
}