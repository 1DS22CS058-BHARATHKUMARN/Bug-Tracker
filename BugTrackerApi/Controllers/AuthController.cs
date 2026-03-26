using BugTrackerApi.DTOs.Auth;
using BugTrackerApi.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace BugTrackerApi.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuthController : ControllerBase
    {
        private readonly IAuthService _authService;

        public AuthController(IAuthService authService)
        {
            _authService = authService;
        }

        [HttpPost("register")]
        public async Task<IActionResult> Register(RegisterDto dto)
        {
            var (success, error, data) = await _authService.RegisterAsync(dto);

            if (!success)
                return BadRequest(new { message = error });

            return Ok(data);
        }

        [HttpPost("login")]
        public async Task<IActionResult> Login(LoginDto dto)
        {
            var (success, error, data) = await _authService.LoginAsync(dto);

            if (!success)
                return Unauthorized(new { message = error });

            return Ok(data);
        }

        [HttpGet("me")]
        [Authorize]
        public async Task<IActionResult> Me()
        {
            var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)!.Value);

            var data = await _authService.GetCurrentUserAsync(userId);

            if (data == null)
                return NotFound();

            return Ok(data);
        }
    }
}