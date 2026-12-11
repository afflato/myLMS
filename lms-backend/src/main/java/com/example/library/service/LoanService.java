package com.example.library.service;

import com.example.library.domain.Book;
import com.example.library.domain.Loan;
import com.example.library.domain.LoanStatus;
import com.example.library.domain.User;
import com.example.library.dto.IssueLoanRequest;
import com.example.library.dto.LoanResponse;
import com.example.library.exception.BusinessRuleException;
import com.example.library.exception.ResourceNotFoundException;
import com.example.library.repository.LoanRepository;
import com.example.library.repository.UserRepository;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class LoanService {

    private final LoanRepository loanRepository;
    private final BookService bookService;
    private final UserRepository userRepository;

    public LoanService(
            LoanRepository loanRepository,
            BookService bookService,
            UserRepository userRepository
    ) {
        this.loanRepository = loanRepository;
        this.bookService = bookService;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public List<LoanResponse> getLoans(LoanStatus status, boolean overdueOnly) {
        LocalDate today = LocalDate.now();
        return loanRepository.findLoansWithDetails(status, overdueOnly, today).stream()
                .map(loan -> toResponse(loan, today))
                .toList();
    }

    @Transactional
    public LoanResponse issueLoan(IssueLoanRequest request, String staffUsername) {
        Book book = bookService.findBook(request.bookId());
        if (book.getAvailableCopies() <= 0) {
            throw new BusinessRuleException("No available copies left for '" + book.getTitle() + "'");
        }

        User issuer = userRepository.findByUsername(staffUsername)
                .orElseThrow(() -> new ResourceNotFoundException("Staff user not found: " + staffUsername));

        book.setAvailableCopies(book.getAvailableCopies() - 1);

        Loan loan = new Loan();
        loan.setBook(book);
        loan.setIssuedBy(issuer);
        loan.setMemberName(request.memberName().trim());
        loan.setMemberEmail(request.memberEmail().trim());
        loan.setMemberPhone(request.memberPhone() == null ? null : request.memberPhone().trim());
        loan.setStatus(LoanStatus.ACTIVE);
        loan.setDueDate(request.dueDate());

        Loan saved = loanRepository.save(loan);
        return toResponse(saved, LocalDate.now());
    }

    @Transactional
    public LoanResponse returnLoan(Long loanId, String staffUsername) {
        Loan loan = loanRepository.findById(loanId)
                .orElseThrow(() -> new ResourceNotFoundException("Loan not found with id: " + loanId));

        if (loan.getStatus() == LoanStatus.RETURNED) {
            throw new BusinessRuleException("Loan is already marked as RETURNED");
        }

        User returner = userRepository.findByUsername(staffUsername)
                .orElseThrow(() -> new ResourceNotFoundException("Staff user not found: " + staffUsername));

        Book book = loan.getBook();
        int nextAvailable = Math.min(book.getTotalCopies(), book.getAvailableCopies() + 1);
        book.setAvailableCopies(nextAvailable);

        loan.setStatus(LoanStatus.RETURNED);
        loan.setReturnedAt(Instant.now());
        loan.setReturnedBy(returner);

        Loan saved = loanRepository.save(loan);
        return toResponse(saved, LocalDate.now());
    }

    private LoanResponse toResponse(Loan loan, LocalDate today) {
        boolean isOverdue = loan.getStatus() == LoanStatus.ACTIVE && loan.getDueDate().isBefore(today);
        return new LoanResponse(
                loan.getId(),
                loan.getBook().getId(),
                loan.getBook().getIsbn(),
                loan.getBook().getTitle(),
                loan.getMemberName(),
                loan.getMemberEmail(),
                loan.getMemberPhone(),
                loan.getStatus(),
                isOverdue,
                loan.getBorrowedAt(),
                loan.getDueDate(),
                loan.getReturnedAt(),
                loan.getIssuedBy().getUsername(),
                loan.getReturnedBy() != null ? loan.getReturnedBy().getUsername() : null
        );
    }
}