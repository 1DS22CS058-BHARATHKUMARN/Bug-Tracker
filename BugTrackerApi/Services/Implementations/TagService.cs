using BugTrackerApi.Data;
using BugTrackerApi.DTOs.Tags;
using BugTrackerApi.Models;
using BugTrackerApi.Services.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace BugTrackerApi.Services.Implementations
{
    public class TagService : ITagService
    {
        private readonly AppDbContext _context;

        public TagService(AppDbContext context)
        {
            _context = context;
        }

        public async Task<ServiceResult<List<TagResponseDto>>> GetAllTagsAsync()
        {
            var tags = await _context.Tags
                .Select(t => new TagResponseDto
                {
                    Id = t.Id,
                    Name = t.Name,
                    ColorCode = t.ColorCode
                })
                .ToListAsync();

            return ServiceResult<List<TagResponseDto>>.Ok(tags);
        }

        public async Task<ServiceResult<TagResponseDto>> CreateTagAsync(CreateTagDto dto)
        {
            // Check for duplicate tag name
            var exists = await _context.Tags.AnyAsync(t => t.Name.ToLower() == dto.Name.ToLower());
            if (exists)
                return ServiceResult<TagResponseDto>.Fail("A tag with this name already exists.");

            var tag = new Tag
            {
                Name = dto.Name,
                ColorCode = dto.ColorCode
            };

            _context.Tags.Add(tag);
            await _context.SaveChangesAsync();

            return ServiceResult<TagResponseDto>.Ok(new TagResponseDto
            {
                Id = tag.Id,
                Name = tag.Name,
                ColorCode = tag.ColorCode
            });
        }

        public async Task<ServiceResult<bool>> AssignTagAsync(int bugId, int tagId)
        {
            var bug = await _context.Bugs.Include(b => b.BugTags).FirstOrDefaultAsync(b => b.Id == bugId);
            if (bug == null)
                return ServiceResult<bool>.Fail("Bug not found.", 404);

            var tag = await _context.Tags.FindAsync(tagId);
            if (tag == null)
                return ServiceResult<bool>.Fail("Tag not found.", 404);

            if (bug.BugTags.Any(bt => bt.TagId == tagId))
                return ServiceResult<bool>.Fail("Tag already assigned to this bug.");

            _context.BugTags.Add(new BugTag { BugId = bugId, TagId = tagId });
            await _context.SaveChangesAsync();

            return ServiceResult<bool>.Ok(true);
        }

        public async Task<ServiceResult<bool>> RemoveTagAsync(int bugId, int tagId)
        {
            var bugTag = await _context.BugTags
                .FirstOrDefaultAsync(bt => bt.BugId == bugId && bt.TagId == tagId);

            if (bugTag == null)
                return ServiceResult<bool>.Fail("Tag not assigned to this bug.", 404);

            _context.BugTags.Remove(bugTag);
            await _context.SaveChangesAsync();

            return ServiceResult<bool>.Ok(true);
        }
    }
}