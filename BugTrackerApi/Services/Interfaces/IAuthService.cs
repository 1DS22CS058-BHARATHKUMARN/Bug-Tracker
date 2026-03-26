using BugTrackerApi.DTOs.Auth;

namespace BugTrackerApi.Services.Interfaces
{
    public interface IAuthService
    {
        Task<(bool Success, string? Error, AuthResponseDto? Data)> RegisterAsync(RegisterDto dto);
        Task<(bool Success, string? Error, AuthResponseDto? Data)> LoginAsync(LoginDto dto);
        Task<AuthResponseDto?> GetCurrentUserAsync(int userId);
    }
}