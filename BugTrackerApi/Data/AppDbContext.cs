using BugTrackerApi.Models;
using Microsoft.EntityFrameworkCore;

namespace BugTrackerApi.Data
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

        public DbSet<User> Users { get; set; }
        public DbSet<Project> Projects { get; set; }
        public DbSet<ProjectMember> ProjectMembers { get; set; }
        public DbSet<Bug> Bugs { get; set; }
        public DbSet<BugStatusHistory> BugStatusHistories { get; set; }
        public DbSet<Notification> Notifications { get; set; }
        public DbSet<Comment> Comments { get; set; }
        public DbSet<Tag> Tags { get; set; }
        public DbSet<BugTag> BugTags { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // Bug ? ReportedBy (no cascade)
            modelBuilder.Entity<Bug>()
                .HasOne(b => b.ReportedBy)
                .WithMany(u => u.ReportedBugs)
                .HasForeignKey(b => b.ReportedById)
                .OnDelete(DeleteBehavior.Restrict);

            // Bug ? AssignedTo (no cascade)
            modelBuilder.Entity<Bug>()
                .HasOne(b => b.AssignedTo)
                .WithMany(u => u.AssignedBugs)
                .HasForeignKey(b => b.AssignedToId)
                .OnDelete(DeleteBehavior.Restrict);

            // BugStatusHistory ? ChangedBy (no cascade)
            modelBuilder.Entity<BugStatusHistory>()
                .HasOne(h => h.ChangedBy)
                .WithMany(u => u.StatusChanges)
                .HasForeignKey(h => h.ChangedById)
                .OnDelete(DeleteBehavior.Restrict);

            // Project ? CreatedBy (no cascade)
            modelBuilder.Entity<Project>()
                .HasOne(p => p.CreatedBy)
                .WithMany()
                .HasForeignKey(p => p.CreatedById)
                .OnDelete(DeleteBehavior.Restrict);

            // Notification ? User (restrict delete to avoid cascade conflict)
            modelBuilder.Entity<Notification>()
                .HasOne(n => n.User)
                .WithMany()
                .HasForeignKey(n => n.UserId)
                .OnDelete(DeleteBehavior.Restrict);

            // Notification ? Bug (restrict delete)
            modelBuilder.Entity<Notification>()
                .HasOne(n => n.Bug)
                .WithMany()
                .HasForeignKey(n => n.BugId)
                .OnDelete(DeleteBehavior.Restrict);
        }
    }
}