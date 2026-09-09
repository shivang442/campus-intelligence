package com.campus.intelligence.config;

import com.campus.intelligence.entity.*;
import com.campus.intelligence.repository.*;
import com.campus.intelligence.service.PriorityScoringService;
import com.campus.intelligence.service.SlaManagementService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Set;

@Component
public class DataSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);

    @Autowired private RoleRepository roleRepository;
    @Autowired private DepartmentRepository departmentRepository;
    @Autowired private CategoryRepository categoryRepository;
    @Autowired private UserRepository userRepository;
    @Autowired private SlaConfigurationRepository slaConfigRepository;
    @Autowired private ComplaintRepository complaintRepository;
    @Autowired private ComplaintStatusHistoryRepository historyRepository;
    @Autowired private CommentRepository commentRepository;
    @Autowired private NotificationRepository notificationRepository;
    @Autowired private MasterIncidentRepository masterIncidentRepository;
    @Autowired private PasswordEncoder passwordEncoder;
    @Autowired private PriorityScoringService priorityScorer;
    @Autowired private SlaManagementService slaService;

    @Override
    public void run(String... args) throws Exception {
        log.info("Checking database seed data...");

        // 1. Roles
        Role studentRole = initRole(RoleName.ROLE_STUDENT);
        Role staffRole = initRole(RoleName.ROLE_STAFF);
        Role adminRole = initRole(RoleName.ROLE_ADMIN);

        // 2. Departments
        Department itDept = initDepartment("IT SUPPORT", "Campus Network & Hardware Infrastructure", "it-head@campus.com");
        Department elecDept = initDepartment("ELECTRICAL", "Power Lines & Electrical Fittings", "elec-head@campus.com");
        Department maintDept = initDepartment("MAINTENANCE", "Civil, Water & Physical Infrastructure", "maint-head@campus.com");
        Department hostelDept = initDepartment("HOSTEL", "Student Accommodation & Mess Operations", "hostel-head@campus.com");
        Department secDept = initDepartment("SECURITY", "Campus Safety, CCTV & Gate Control", "sec-head@campus.com");
        Department transDept = initDepartment("TRANSPORT", "University Fleet & Shuttles", "trans-head@campus.com");
        Department libDept = initDepartment("LIBRARY", "Library Access & Resources", "lib-head@campus.com");
        Department cantDept = initDepartment("CANTEEN", "Cafeteria & Hygiene Standards", "canteen-head@campus.com");

        // 3. Categories
        Category catWifi = initCategory("INTERNET", "WiFi, Ethernet & Server Connection", itDept, 8);
        Category catPower = initCategory("ELECTRICITY", "Short Circuits, Power Cut & Lighting", elecDept, 9);
        Category catWater = initCategory("WATER", "Pipe Leakage, Tap & Drainage Issues", maintDept, 7);
        Category catClean = initCategory("CLEANLINESS", "Sanitation & Waste Management", maintDept, 5);
        Category catHostel = initCategory("HOSTEL", "Furniture, Doors & Locks", hostelDept, 6);
        Category catSec = initCategory("SECURITY", "Safety Concerns & Lost Property", secDept, 8);
        Category catTrans = initCategory("TRANSPORT", "Bus Delay & Vehicle Issues", transDept, 4);
        Category catLib = initCategory("LIBRARY", "Book Availability & Quiet Zones", libDept, 3);
        Category catCant = initCategory("CANTEEN", "Food Quality & Mess Cleanliness", cantDept, 5);
        Category catOther = initCategory("OTHER", "General Campus Inquiries", maintDept, 3);

        // 4. SLA Configurations
        initSlaConfig(Priority.CRITICAL, 4, 20);
        initSlaConfig(Priority.HIGH, 8, 20);
        initSlaConfig(Priority.MEDIUM, 24, 20);
        initSlaConfig(Priority.LOW, 72, 20);

        // 5. Users (Admin, Staff, Students)
        User admin = initUser("System Admin", "admin@campus.com", "Admin@123", adminRole, null, "ADM-001");
        User staffIT = initUser("Rajesh Kumar (IT)", "it@campus.com", "Staff@123", staffRole, itDept, "EMP-IT01");
        User staffMaint = initUser("Suresh Sharma (Maint)", "maintenance@campus.com", "Staff@123", staffRole, maintDept, "EMP-MN01");
        User staffSec = initUser("Vikram Singh (Security)", "security@campus.com", "Staff@123", staffRole, secDept, "EMP-SC01");
        User staffElec = initUser("Anita Roy (Electrical)", "electrical@campus.com", "Staff@123", staffRole, elecDept, "EMP-EL01");

        User student1 = initUser("Alex Rivera", "student@campus.com", "Student@123", studentRole, null, "STU-2024-001");
        User student2 = initUser("Priya Sharma", "alex@campus.com", "Student@123", studentRole, null, "STU-2024-002");
        User student3 = initUser("Rohan Patel", "rohan@campus.com", "Student@123", studentRole, null, "STU-2024-003");

        // Seed Sample Complaints if database is empty
        if (complaintRepository.count() == 0) {
            log.info("Seeding sample complaints & history...");

            // Complaint 1: WiFi issue (OPEN, High priority)
            Complaint c1 = createSeedComplaint(
                    "WiFi disconnected in Hostel B Block 3rd Floor",
                    "The campus WiFi router in 3rd floor hallway Hostel B has been offline since morning. Over 45 students unable to complete online assignments.",
                    "Hostel B Block - 3rd Floor", 45, "HIGH", catWifi, itDept, student1, null, ComplaintStatus.OPEN
            );

            // Complaint 2: Water leakage (ASSIGNED, High priority)
            Complaint c2 = createSeedComplaint(
                    "Water leakage near Main Library Entrance",
                    "Heavy water pipe leak near the main glass entrance of the Central Library creating a major slipping hazard for visitors.",
                    "Central Library Gate 1", 120, "CRITICAL", catWater, maintDept, student2, staffMaint, ComplaintStatus.ASSIGNED
            );

            // Complaint 3: Power Outage in Lab (IN_PROGRESS, Critical priority)
            Complaint c3 = createSeedComplaint(
                    "Power Failure in Computer Lab 3",
                    "Complete electrical trip in CS Lab 3 during practical exam session. Circuit breaker keeps tripping when computers are turned on.",
                    "Academic Block 2 - Room 304", 60, "CRITICAL", catPower, elecDept, student3, staffElec, ComplaintStatus.IN_PROGRESS
            );

            // Complaint 4: Potential duplicate of Complaint 1 for Admin review
            Complaint c4 = createSeedComplaint(
                    "Internet unavailable in B Block hostel floor 3",
                    "WiFi connection has dropped completely in Hostel B 3rd floor corridor. Please reset the router.",
                    "Hostel B Floor 3", 30, "HIGH", catWifi, itDept, student2, null, ComplaintStatus.OPEN
            );
            c4.setDuplicateFlagged(true);
            c4.setDuplicateSimilarityScore(72.5);
            c4.setDuplicateOfId(c1.getId());
            complaintRepository.save(c4);

            // Complaint 5: Resolved issue (RESOLVED, Medium priority, with feedback)
            Complaint c5 = createSeedComplaint(
                    "Street light flickering near Girls Hostel Gate",
                    "The high mast LED street lamp near Gate 2 keeps flickering continuously, causing security concerns at night.",
                    "Girls Hostel Gate 2", 15, "MEDIUM", catPower, elecDept, student1, staffElec, ComplaintStatus.RESOLVED
            );
            c5.setResolvedAt(LocalDateTime.now().minusHours(3));
            c5.setResolutionNote("Replaced faulty LED driver unit and tested line stability for 30 minutes.");
            c5.setSlaStatus(SlaStatus.RESOLVED_WITHIN_SLA);
            complaintRepository.save(c5);

            // Master Incident seed
            MasterIncident mi = MasterIncident.builder()
                    .title("Hostel B Campus Network Hardware Failure")
                    .description("Core switch failure affecting wireless access points in Hostel B Block 2nd & 3rd Floors.")
                    .status(ComplaintStatus.IN_PROGRESS)
                    .priority(Priority.HIGH)
                    .affectedUsersCount(75)
                    .department(itDept)
                    .createdBy(admin)
                    .assignedTo(staffIT)
                    .build();
            mi = masterIncidentRepository.save(mi);

            c1.setMasterIncident(mi);
            c4.setMasterIncident(mi);
            complaintRepository.save(c1);
            complaintRepository.save(c4);

            // Comments seed
            Comment comm1 = Comment.builder()
                    .content("Inspected switch box. Replacement module requested from stores.")
                    .internal(true)
                    .complaint(c3)
                    .author(staffElec)
                    .build();
            commentRepository.save(comm1);

            Comment comm2 = Comment.builder()
                    .content("Our team is working on the power breaker issue. Expected resolution in 2 hours.")
                    .internal(false)
                    .complaint(c3)
                    .author(staffElec)
                    .build();
            commentRepository.save(comm2);

            // Notifications seed
            initNotification(student1, "Complaint Submitted #1", "Your complaint has been submitted successfully.", "COMPLAINT_CREATED", c1.getId());
            initNotification(staffElec, "Complaint Assigned #3", "You have been assigned to Power Failure in Computer Lab 3", "ASSIGNED", c3.getId());
            initNotification(admin, "⚠️ SLA Warning: Complaint #2", "Water leakage near Main Library Entrance is nearing SLA limit", "SLA_WARNING", c2.getId());

            log.info("Database seeding complete!");
        }
    }

    private Role initRole(RoleName name) {
        return roleRepository.findByName(name)
                .orElseGet(() -> roleRepository.save(new Role(null, name)));
    }

    private Department initDepartment(String name, String desc, String email) {
        return departmentRepository.findByNameIgnoreCase(name)
                .orElseGet(() -> departmentRepository.save(
                        Department.builder().name(name).description(desc).headEmail(email).active(true).build()
                ));
    }

    private Category initCategory(String name, String desc, Department dept, int weight) {
        return categoryRepository.findByActiveTrue().stream()
                .filter(c -> c.getName().equalsIgnoreCase(name)).findFirst()
                .orElseGet(() -> categoryRepository.save(
                        Category.builder().name(name).description(desc).defaultDepartment(dept).criticalityWeight(weight).active(true).build()
                ));
    }

    private void initSlaConfig(Priority priority, int hours, int threshold) {
        slaConfigRepository.findByPriority(priority).orElseGet(() ->
                slaConfigRepository.save(SlaConfiguration.builder().priority(priority).resolutionHours(hours).warningThresholdPercent(threshold).active(true).build())
        );
    }

    private User initUser(String name, String email, String password, Role role, Department dept, String code) {
        return userRepository.findByEmail(email).orElseGet(() ->
                userRepository.save(User.builder()
                        .name(name)
                        .email(email)
                        .password(passwordEncoder.encode(password))
                        .roles(Set.of(role))
                        .department(dept)
                        .studentId(role.getName() == RoleName.ROLE_STUDENT ? code : null)
                        .employeeId(role.getName() != RoleName.ROLE_STUDENT ? code : null)
                        .active(true)
                        .build())
        );
    }

    private Complaint createSeedComplaint(String title, String desc, String location, int users, String severity, Category cat, Department dept, User student, User staff, ComplaintStatus status) {
        int score = priorityScorer.calculateScore(users, severity, cat);
        Priority priority = priorityScorer.mapToPriority(score);
        LocalDateTime slaDeadline = slaService.calculateDeadline(priority);

        Complaint c = Complaint.builder()
                .title(title)
                .description(desc)
                .location(location)
                .affectedUsers(users)
                .severity(severity)
                .status(status)
                .priority(priority)
                .priorityScore(score)
                .slaStatus(SlaStatus.WITHIN_SLA)
                .slaDeadline(slaDeadline)
                .category(cat)
                .department(dept)
                .student(student)
                .assignedTo(staff)
                .canReopen(true)
                .build();
        c = complaintRepository.save(c);

        ComplaintStatusHistory history = ComplaintStatusHistory.builder()
                .complaint(c)
                .fromStatus(null)
                .toStatus(status)
                .note("Initial status: " + status)
                .changedBy(student)
                .build();
        historyRepository.save(history);

        return c;
    }

    private void initNotification(User recipient, String title, String msg, String type, Long refId) {
        Notification n = Notification.builder()
                .recipient(recipient)
                .title(title)
                .message(msg)
                .type(type)
                .referenceId(refId)
                .referenceType("COMPLAINT")
                .read(false)
                .build();
        notificationRepository.save(n);
    }
}
