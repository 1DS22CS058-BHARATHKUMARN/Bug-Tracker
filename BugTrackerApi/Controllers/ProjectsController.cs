using BugTrackerApi.DTOs.Projects;
using BugTrackerApi.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace BugTrackerApi.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class ProjectsController : ControllerBase
    {
        private readonly IProjectService _projectService;

        public ProjectsController(IProjectService projectService)
        {
            _projectService = projectService;
        }

        private int GetCurrentUserId() =>
            int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)!.Value);

        private string GetCurrentUserRole() =>
            User.FindFirst(ClaimTypes.Role)!.Value;

        [HttpGet]
        public async Task<IActionResult> GetAll(
            [FromQuery] int pageNumber = 1,
            [FromQuery] int pageSize = 20,
            [FromQuery] string? sortBy = "CreatedAt",
            [FromQuery] string? sortOrder = "desc",
            [FromQuery] string? search = null)
        {
            var result = await _projectService.GetAllAsync(
                GetCurrentUserId(), GetCurrentUserRole(),
                pageNumber, pageSize,
                sortBy, sortOrder,
                search);

            return Ok(result);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var (success, error, forbidden, data) =
                await _projectService.GetByIdAsync(id, GetCurrentUserId(), GetCurrentUserRole());

            if (forbidden) return Forbid();
            if (!success) return NotFound(new { message = error });

            return Ok(data);
        }

        [HttpPost]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Create(CreateProjectDto dto)
        {
            var (success, error, data) =
                await _projectService.CreateAsync(dto, GetCurrentUserId());

            if (!success) return BadRequest(new { message = error });

            return Ok(data);
        }

        [HttpPut("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Update(int id, UpdateProjectDto dto)
        {
            var (success, error) = await _projectService.UpdateAsync(id, dto);

            if (!success) return NotFound(new { message = error });

            return Ok(new { message = "Project updated successfully." });
        }

        [HttpDelete("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Delete(int id)
        {
            var (success, error) = await _projectService.DeleteAsync(id);

            if (!success) return NotFound(new { message = error });

            return Ok(new { message = "Project deleted successfully." });
        }

        [HttpPost("{id}/members")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> AddMember(int id, AddMemberDto dto)
        {
            var (success, error) = await _projectService.AddMemberAsync(id, dto);

            if (!success) return BadRequest(new { message = error });

            return Ok(new { message = "Member added to project successfully." });
        }

        [HttpDelete("{id}/members/{userId}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> RemoveMember(int id, int userId)
        {
            var (success, error) = await _projectService.RemoveMemberAsync(id, userId);

            if (!success) return NotFound(new { message = error });

            return Ok(new { message = "Member removed from project successfully." });
        }

        [HttpGet("{id}/members")]
        public async Task<IActionResult> GetMembers(int id)
        {
            var (success, error, data) = await _projectService.GetMembersAsync(id);

            if (!success) return NotFound(new { message = error });

            return Ok(data);
        }
    }
}