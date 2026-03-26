using BugTrackerApi.DTOs.Bugs;
using BugTrackerApi.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace BugTrackerApi.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class BugsController : ControllerBase
    {
        private readonly IBugService _bugService;

        public BugsController(IBugService bugService)
        {
            _bugService = bugService;
        }

        private int GetCurrentUserId() =>
            int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)!.Value);

        private string GetCurrentUserRole() =>
            User.FindFirst(ClaimTypes.Role)!.Value;

        [HttpGet]
        public async Task<IActionResult> GetAll(
            [FromQuery] int? projectId,
            [FromQuery] string? status,
            [FromQuery] string? priority,
            [FromQuery] int? assignedToId,
            [FromQuery] int pageNumber = 1,
            [FromQuery] int pageSize = 20,
            [FromQuery] string? sortBy = "CreatedAt",
            [FromQuery] string? sortOrder = "desc",
            [FromQuery] string? search = null,
            [FromQuery] DateTime? createdFrom = null,
            [FromQuery] DateTime? createdTo = null)
        {
            var result = await _bugService.GetAllAsync(
                GetCurrentUserId(), GetCurrentUserRole(),
                projectId, status, priority, assignedToId,
                pageNumber, pageSize,
                sortBy, sortOrder,
                search,
                createdFrom, createdTo);

            return Ok(result);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var (success, error, forbidden, data) =
                await _bugService.GetByIdAsync(id, GetCurrentUserId(), GetCurrentUserRole());

            if (forbidden) return Forbid();
            if (!success) return NotFound(new { message = error });

            return Ok(data);
        }

        [HttpPost]
        [Authorize(Roles = "Admin,Reporter")]
        public async Task<IActionResult> Create(CreateBugDto dto)
        {
            var (success, error, data) =
                await _bugService.CreateAsync(dto, GetCurrentUserId());

            if (!success) return BadRequest(new { message = error });

            return Ok(data);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, UpdateBugDto dto)
        {
            var (success, error, forbidden) =
                await _bugService.UpdateAsync(id, dto, GetCurrentUserId(), GetCurrentUserRole());

            if (forbidden) return Forbid();
            if (!success) return BadRequest(new { message = error });

            return Ok(new { message = "Bug updated successfully." });
        }

        [HttpDelete("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Delete(int id)
        {
            var (success, error) = await _bugService.DeleteAsync(id);

            if (!success) return NotFound(new { message = error });

            return Ok(new { message = "Bug deleted successfully." });
        }

        [HttpPatch("{id}/status")]
        [Authorize(Roles = "Admin,Developer")]
        public async Task<IActionResult> UpdateStatus(int id, UpdateStatusDto dto)
        {
            var (success, error, forbidden) =
                await _bugService.UpdateStatusAsync(id, dto, GetCurrentUserId(), GetCurrentUserRole());

            if (forbidden) return Forbid();
            if (!success) return BadRequest(new { message = error });

            return Ok(new { message = $"Bug status updated to {dto.NewStatus}." });
        }

        [HttpPatch("{id}/assign")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Assign(int id, AssignBugDto dto)
        {
            var (success, error, forbidden) =
                await _bugService.AssignAsync(id, dto, GetCurrentUserId());

            if (forbidden) return Forbid();
            if (!success) return BadRequest(new { message = error });

            return Ok(new { message = dto.AssignedToId.HasValue ? "Bug assigned." : "Bug unassigned." });
        }

        [HttpGet("{id}/history")]
        public async Task<IActionResult> GetHistory(int id)
        {
            var (success, error, data) = await _bugService.GetHistoryAsync(id);

            if (!success) return NotFound(new { message = error });

            return Ok(data);
        }
    }
}