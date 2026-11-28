package com.legalcasemanagement.controller;

import com.legalcasemanagement.dto.CaseDTO;
import com.legalcasemanagement.entity.Case;
import com.legalcasemanagement.repository.CaseRepository;
import com.legalcasemanagement.repository.ClientRepository;
import com.legalcasemanagement.repository.DocumentRepository;
import com.legalcasemanagement.repository.HearingRepository;
import com.legalcasemanagement.service.CaseService;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;

import java.util.List;

@Controller
public class HomeController {

    private final CaseService caseService;
    private final CaseRepository caseRepository;
    private final ClientRepository clientRepository;
    private final HearingRepository hearingRepository;
    private final DocumentRepository documentRepository;

    public HomeController(CaseService caseService,
                          CaseRepository caseRepository,
                          ClientRepository clientRepository,
                          HearingRepository hearingRepository,
                          DocumentRepository documentRepository) {
        this.caseService = caseService;
        this.caseRepository = caseRepository;
        this.clientRepository = clientRepository;
        this.hearingRepository = hearingRepository;
        this.documentRepository = documentRepository;
    }

    @GetMapping("/")
    public String login() {
        return "login";
    }

    @GetMapping("/login")
    public String loginPage() {
        return "login";
    }

    /**
     * Shared dashboard for all authenticated roles. Each role is redirected here by
     * {@link com.legalcasemanagement.security.CustomAuthenticationSuccessHandler}.
     */
    @GetMapping({"/dashboard", "/advocate-dashboard", "/staff-dashboard"})
    public String dashboard(Model model, @AuthenticationPrincipal UserDetails userDetails) {
        if (userDetails == null) {
            return "redirect:/login";
        }

        long totalCases = caseRepository.count();
        long activeCases = caseRepository.countByCaseStatus(Case.CaseStatus.ACTIVE);
        long closedCases = caseRepository.countByCaseStatus(Case.CaseStatus.CLOSED);
        long pendingCases = caseRepository.countByCaseStatus(Case.CaseStatus.PENDING);
        long upcomingHearings = hearingRepository.countUpcomingHearings();
        long totalClients = clientRepository.count();
        long totalDocuments = documentRepository.count();

        model.addAttribute("totalCases", totalCases);
        model.addAttribute("activeCases", activeCases);
        model.addAttribute("closedCases", closedCases);
        model.addAttribute("pendingCases", pendingCases);
        model.addAttribute("upcomingHearings", upcomingHearings);
        model.addAttribute("totalClients", totalClients);
        model.addAttribute("totalDocuments", totalDocuments);

        // Recent cases (first page ordered by id)
        List<CaseDTO> recentCases = caseService.getAllCases(0, 5, "id").getContent();
        model.addAttribute("recentCases", recentCases);

        return "dashboard";
    }

    @GetMapping("/cases")
    public String casesPage(Model model) {
        return "cases";
    }

    @GetMapping("/clients")
    public String clientsPage(Model model) {
        return "clients";
    }

    @GetMapping("/hearings")
    public String hearingsPage(Model model) {
        return "hearings";
    }

    @GetMapping("/documents")
    public String documentsPage(Model model) {
        return "documents";
    }

    @GetMapping("/search")
    public String searchPage(Model model) {
        return "search";
    }

    @GetMapping("/profile")
    public String profilePage(Model model) {
        return "profile";
    }
}
