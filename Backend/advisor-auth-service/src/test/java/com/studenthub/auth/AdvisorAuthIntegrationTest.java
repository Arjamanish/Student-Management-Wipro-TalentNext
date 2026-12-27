package com.studenthub.auth;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.studenthub.auth.dto.ChangePasswordRequest;
import com.studenthub.auth.dto.LoginRequest;
import com.studenthub.auth.dto.RegisterAdvisorRequest;
import com.studenthub.auth.dto.UpdateProfileRequest;
import com.studenthub.auth.entity.AdvisorAccount;
import com.studenthub.auth.entity.AdvisorSession;
import com.studenthub.auth.repository.AdvisorAccountRepository;
import com.studenthub.auth.repository.AdvisorSessionRepository;
import com.studenthub.auth.service.AdvisorAuthService;
import jakarta.servlet.http.Cookie;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class AdvisorAuthIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private AdvisorAccountRepository accountRepository;

    @Autowired
    private AdvisorSessionRepository sessionRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @BeforeEach
    void resetDatabase() {
        sessionRepository.deleteAll();
        accountRepository.deleteAll();
    }

    @Test
    void test01_successfulAdvisorRegistrationDefaultsToAcademicAdvisor() throws Exception {
        MvcResult result = registerAdvisor("Dr. Meera Deshpande", "meera.advisor@studenthub.edu", "Computer Science", "AdvisorPass!99", null);

        Cookie sessionCookie = result.getResponse().getCookie("SH_ADVISOR_SESSION");
        Cookie csrfCookie = result.getResponse().getCookie("SH_CSRF_TOKEN");
        assertThat(sessionCookie).isNotNull();
        assertThat(sessionCookie.isHttpOnly()).isTrue();
        assertThat(csrfCookie).isNotNull();
        assertThat(csrfCookie.isHttpOnly()).isFalse();
        assertThat(result.getResponse().getHeader("X-CSRF-TOKEN")).isEqualTo(csrfCookie.getValue());

        AdvisorAccount stored = accountRepository.findByEmailIgnoreCase("meera.advisor@studenthub.edu").orElseThrow();
        assertThat(stored.getPasswordHash()).isNotEqualTo("AdvisorPass!99");
        assertThat(passwordEncoder.matches("AdvisorPass!99", stored.getPasswordHash())).isTrue();
        assertThat(sessionRepository.findAll()).hasSize(1);
        assertThat(sessionRepository.findAll().get(0).getTokenHash()).isNotEqualTo(sessionCookie.getValue());
    }

    @Test
    void test02_duplicateEmailRegistrationIsRejectedWithConflict() throws Exception {
        registerAdvisor("Dr. Meera Deshpande", "dup@studenthub.edu", "Computer Science", "AdvisorPass!99", null);

        RegisterAdvisorRequest duplicate = buildRegisterRequest("Another Name", "DUP@studenthub.edu", "Mathematics", "AdvisorPass!99", null);
        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(duplicate)))
                .andExpect(status().isConflict());
    }

    @Test
    void test03_publicRegistrationCannotAssignAdministratorRole() throws Exception {
        RegisterAdvisorRequest escalated = buildRegisterRequest("Privilege Tester", "escalate@studenthub.edu", "Computer Science", "AdvisorPass!99", "ADMINISTRATOR");

        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(escalated)))
                .andExpect(status().isForbidden());

        assertThat(accountRepository.findByEmailIgnoreCase("escalate@studenthub.edu")).isEmpty();
    }

    @Test
    void test04_successfulLoginIssuesSessionAndCsrfCookies() throws Exception {
        registerAdvisor("Prof. Rohan Nair", "rohan@studenthub.edu", "Electronics", "RohanPass!123", null);

        MvcResult loginResult = loginAdvisor("rohan@studenthub.edu", "RohanPass!123", true);
        assertThat(loginResult.getResponse().getCookie("SH_ADVISOR_SESSION")).isNotNull();
        assertThat(loginResult.getResponse().getCookie("SH_CSRF_TOKEN")).isNotNull();
        assertThat(loginResult.getResponse().getHeader("X-CSRF-TOKEN")).isNotBlank();
    }

    @Test
    void test05_invalidPasswordLoginIsRejected() throws Exception {
        registerAdvisor("Prof. Rohan Nair", "rohan@studenthub.edu", "Electronics", "RohanPass!123", null);

        LoginRequest bad = new LoginRequest();
        bad.setEmail("rohan@studenthub.edu");
        bad.setPassword("WrongPassword!1");

        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(bad)))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void test06_unknownEmailLoginIsRejected() throws Exception {
        LoginRequest unknown = new LoginRequest();
        unknown.setEmail("nobody@studenthub.edu");
        unknown.setPassword("AdvisorPass!99");

        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(unknown)))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void test07_sessionVerificationReturnsAdvisorProfile() throws Exception {
        MvcResult reg = registerAdvisor("Prof. Kavya Iyer", "kavya@studenthub.edu", "Physics", "KavyaPass!99", null);
        Cookie session = reg.getResponse().getCookie("SH_ADVISOR_SESSION");

        mockMvc.perform(get("/api/auth/session").cookie(session))
                .andExpect(status().isOk())
                .andExpect(header().exists("X-CSRF-TOKEN"))
                .andExpect(jsonPath("$.email").value("kavya@studenthub.edu"))
                .andExpect(jsonPath("$.department").value("Physics"))
                .andExpect(jsonPath("$.role").value("ACADEMIC_ADVISOR"));
    }

    @Test
    void test08_invalidSessionTokenIsRejected() throws Exception {
        mockMvc.perform(get("/api/auth/session")
                        .cookie(new Cookie("SH_ADVISOR_SESSION", "forged-random-token-value")))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void test09_expiredSessionIsRejected() throws Exception {
        AdvisorAccount advisor = accountRepository.save(new AdvisorAccount(
                "Expired User",
                "expired@studenthub.edu",
                passwordEncoder.encode("ExpiredPass!99"),
                "ACADEMIC_ADVISOR",
                "Chemistry"
        ));
        String rawExpiredToken = "expired-session-token-123";
        sessionRepository.save(new AdvisorSession(
                AdvisorAuthService.hashToken(rawExpiredToken),
                advisor.getAdvisorId(),
                Instant.now().minus(2, ChronoUnit.DAYS),
                Instant.now().minus(1, ChronoUnit.MINUTES)
        ));

        mockMvc.perform(get("/api/auth/session")
                        .cookie(new Cookie("SH_ADVISOR_SESSION", rawExpiredToken)))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void test10_and_11_logoutRevokesSessionAndRevokedSessionIsRejected() throws Exception {
        MvcResult reg = registerAdvisor("Dr. Meera Deshpande", "logout@studenthub.edu", "Computer Science", "LogoutPass!99", null);
        Cookie session = reg.getResponse().getCookie("SH_ADVISOR_SESSION");
        Cookie csrf = reg.getResponse().getCookie("SH_CSRF_TOKEN");

        mockMvc.perform(post("/api/auth/logout")
                        .cookie(session, csrf)
                        .header("X-CSRF-TOKEN", csrf.getValue()))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/auth/session").cookie(session))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void test12_and_13_changePasswordValidationAndExistingSessionInvalidation() throws Exception {
        registerAdvisor("Dr. Sameer Rao", "sameer@studenthub.edu", "Mathematics", "CurrentPass!1", null);
        MvcResult firstLogin = loginAdvisor("sameer@studenthub.edu", "CurrentPass!1", false);
        MvcResult secondLogin = loginAdvisor("sameer@studenthub.edu", "CurrentPass!1", false);

        Cookie firstSession = firstLogin.getResponse().getCookie("SH_ADVISOR_SESSION");
        Cookie secondSession = secondLogin.getResponse().getCookie("SH_ADVISOR_SESSION");
        Cookie secondCsrf = secondLogin.getResponse().getCookie("SH_CSRF_TOKEN");

        // Wrong current password rejected
        ChangePasswordRequest badPwd = new ChangePasswordRequest();
        badPwd.setCurrentPassword("WrongCurrent!1");
        badPwd.setNewPassword("UpdatedPass!2026");
        mockMvc.perform(post("/api/auth/change-password")
                        .cookie(secondSession, secondCsrf)
                        .header("X-CSRF-TOKEN", secondCsrf.getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(badPwd)))
                .andExpect(status().isUnauthorized());

        // Short new password rejected with 400
        ChangePasswordRequest shortPwd = new ChangePasswordRequest();
        shortPwd.setCurrentPassword("CurrentPass!1");
        shortPwd.setNewPassword("short");
        mockMvc.perform(post("/api/auth/change-password")
                        .cookie(secondSession, secondCsrf)
                        .header("X-CSRF-TOKEN", secondCsrf.getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(shortPwd)))
                .andExpect(status().isBadRequest());

        // Valid change-password invalidates BOTH earlier sessions and issues a new rotated session
        ChangePasswordRequest validPwd = new ChangePasswordRequest();
        validPwd.setCurrentPassword("CurrentPass!1");
        validPwd.setNewPassword("UpdatedPass!2026");
        MvcResult rotatedResult = mockMvc.perform(post("/api/auth/change-password")
                        .cookie(secondSession, secondCsrf)
                        .header("X-CSRF-TOKEN", secondCsrf.getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(validPwd)))
                .andExpect(status().isOk())
                .andReturn();

        Cookie rotatedSession = rotatedResult.getResponse().getCookie("SH_ADVISOR_SESSION");
        assertThat(rotatedSession).isNotNull();

        mockMvc.perform(get("/api/auth/session").cookie(firstSession))
                .andExpect(status().isUnauthorized());
        mockMvc.perform(get("/api/auth/session").cookie(secondSession))
                .andExpect(status().isUnauthorized());
        mockMvc.perform(get("/api/auth/session").cookie(rotatedSession))
                .andExpect(status().isOk());
    }

    @Test
    void test14_unauthenticatedProtectedRequestsAreRejected() throws Exception {
        mockMvc.perform(get("/api/auth/admin/advisors"))
                .andExpect(status().isUnauthorized());

        UpdateProfileRequest update = new UpdateProfileRequest();
        update.setFullName("Unauthorized Update");
        update.setDepartment("Computer Science");
        mockMvc.perform(put("/api/auth/profile")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(update)))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void test15_roleBasedAuthorizationRestrictsAdminEndpoints() throws Exception {
        MvcResult regularReg = registerAdvisor("Regular Advisor", "regular@studenthub.edu", "Biology", "RegularPass!1", null);
        Cookie regularSession = regularReg.getResponse().getCookie("SH_ADVISOR_SESSION");
        Cookie regularCsrf = regularReg.getResponse().getCookie("SH_CSRF_TOKEN");
        AdvisorAccount regularAccount = accountRepository.findByEmailIgnoreCase("regular@studenthub.edu").orElseThrow();

        // Standard advisor forbidden from viewing all advisors or elevating roles
        mockMvc.perform(get("/api/auth/admin/advisors").cookie(regularSession))
                .andExpect(status().isForbidden());

        mockMvc.perform(put("/api/auth/admin/advisors/" + regularAccount.getAdvisorId() + "/role")
                        .cookie(regularSession, regularCsrf)
                        .header("X-CSRF-TOKEN", regularCsrf.getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("role", "ADMINISTRATOR"))))
                .andExpect(status().isForbidden());

        // Seeded administrator can list advisors and promote role
        accountRepository.save(new AdvisorAccount(
                "Prof. Vikram Menon",
                "admin@studenthub.edu",
                passwordEncoder.encode("AdminPass!99"),
                "ADMINISTRATOR",
                "Academic Administration"
        ));
        MvcResult adminLogin = loginAdvisor("admin@studenthub.edu", "AdminPass!99", false);
        Cookie adminSession = adminLogin.getResponse().getCookie("SH_ADVISOR_SESSION");
        Cookie adminCsrf = adminLogin.getResponse().getCookie("SH_CSRF_TOKEN");

        mockMvc.perform(get("/api/auth/admin/advisors").cookie(adminSession))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(2));

        mockMvc.perform(put("/api/auth/admin/advisors/" + regularAccount.getAdvisorId() + "/role")
                        .cookie(adminSession, adminCsrf)
                        .header("X-CSRF-TOKEN", adminCsrf.getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("role", "DEPARTMENT_ADVISOR"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.role").value("DEPARTMENT_ADVISOR"));
    }

    @Test
    void test16_csrfAndOriginValidationProtectStateChangingRequests() throws Exception {
        MvcResult reg = registerAdvisor("Dr. Meera Deshpande", "csrf@studenthub.edu", "Computer Science", "CsrfPass!99", null);
        Cookie session = reg.getResponse().getCookie("SH_ADVISOR_SESSION");
        Cookie csrf = reg.getResponse().getCookie("SH_CSRF_TOKEN");

        UpdateProfileRequest update = new UpdateProfileRequest();
        update.setFullName("Dr. Meera Kulkarni");
        update.setDepartment("Information Technology");

        // Missing X-CSRF-TOKEN header
        mockMvc.perform(put("/api/auth/profile")
                        .cookie(session, csrf)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(update)))
                .andExpect(status().isForbidden());

        // Mismatched X-CSRF-TOKEN header
        mockMvc.perform(put("/api/auth/profile")
                        .cookie(session, csrf)
                        .header("X-CSRF-TOKEN", "wrong-csrf-token")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(update)))
                .andExpect(status().isForbidden());

        // Untrusted Origin header
        mockMvc.perform(put("/api/auth/profile")
                        .cookie(session, csrf)
                        .header("X-CSRF-TOKEN", csrf.getValue())
                        .header("Origin", "https://evil-site.example")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(update)))
                .andExpect(status().isForbidden());

        // Valid Origin + matching X-CSRF-TOKEN succeeds
        mockMvc.perform(put("/api/auth/profile")
                        .cookie(session, csrf)
                        .header("X-CSRF-TOKEN", csrf.getValue())
                        .header("Origin", "http://localhost:5173")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(update)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.fullName").value("Dr. Meera Kulkarni"));
    }

    private MvcResult registerAdvisor(String fullName, String email, String dept, String password, String role) throws Exception {
        RegisterAdvisorRequest reg = buildRegisterRequest(fullName, email, dept, password, role);
        return mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(reg)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.role").value("ACADEMIC_ADVISOR"))
                .andReturn();
    }

    private RegisterAdvisorRequest buildRegisterRequest(String fullName, String email, String dept, String password, String role) {
        RegisterAdvisorRequest reg = new RegisterAdvisorRequest();
        reg.setFullName(fullName);
        reg.setEmail(email);
        reg.setDepartment(dept);
        reg.setPassword(password);
        reg.setRole(role);
        return reg;
    }

    private MvcResult loginAdvisor(String email, String password, boolean rememberMe) throws Exception {
        LoginRequest req = new LoginRequest();
        req.setEmail(email);
        req.setPassword(password);
        req.setRememberMe(rememberMe);
        return mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isOk())
                .andReturn();
    }
}
