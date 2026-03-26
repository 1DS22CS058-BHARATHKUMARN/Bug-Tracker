using BugTrackerApi.DTOs.Projects;
using BugTrackerApi.Helpers;

namespace BugTrackerApi.Services.Interfaces
{
    public interface IProjectService
    {
        Task<PagedResult<ProjectResponseDto>> GetAllAsync(
            int userId, string role,
            int pageNumber, int pageSize,
            string? sortBy, string? sortOrder,
            string? search);

        Task<(bool Success, string? Error, bool Forbidden, object? Data)> GetByIdAsync(int id, int userId, string role);
        Task<(bool Success, string? Error, ProjectResponseDto? Data)> CreateAsync(CreateProjectDto dto, int userId);
        Task<(bool Success, string? Error)> UpdateAsync(int id, UpdateProjectDto dto);
        Task<(bool Success, string? Error)> DeleteAsync(int id);
        Task<(bool Success, string? Error)> AddMemberAsync(int projectId, AddMemberDto dto);
        Task<(bool Success, string? Error)> RemoveMemberAsync(int projectId, int userId);
        Task<(bool Success, string? Error, IEnumerable<ProjectMemberResponseDto>? Data)> GetMembersAsync(int projectId);
    }
}