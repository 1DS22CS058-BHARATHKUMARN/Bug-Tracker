using BugTrackerApi.DTOs.Dashboard;

namespace BugTrackerApi.Services.Interfaces
{
    public interface IDashboardService
    {
        Task<DashboardStatsDto> GetStatsAsync(int userId, string role);
    }
}