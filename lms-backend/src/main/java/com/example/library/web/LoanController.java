package com.example.library.web;

import com.example.library.domain.LoanStatus;
import com.example.library.dto.IssueLoanRequest;
import com.example.library.dto.LoanResponse;
import com.example.library.service.LoanService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/loans")
@PreAuthorize("hasAnyRole('ADMIN', 'LIBRARIAN')")
public class LoanController {

    private final LoanService loanService;

    public LoanController(LoanService loanService) {
        this.loanService = loanService;
    }

    @GetMapping
    public ResponseEntity<List<LoanResponse>> getLoans(
            @RequestParam(required = false) LoanStatus status,
            @RequestParam(defaultValue = "false") boolean overdueOnly
    ) {
        return ResponseEntity.ok(loanService.getLoans(status, overdueOnly));
    }

    @PostMapping
    public ResponseEntity<LoanResponse> issueLoan(
            @Valid @RequestBody IssueLoanRequest request,
            Authentication authentication
    ) {
        LoanResponse created = loanService.issueLoan(request, authentication.getName());
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PatchMapping("/{id}/return")
    public ResponseEntity<LoanResponse> returnLoan(
            @PathVariable Long id,
            Authentication authentication
    ) {
        return ResponseEntity.ok(loanService.returnLoan(id, authentication.getName()));
    }
}