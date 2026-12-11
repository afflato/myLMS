package com.example.library.service;

import com.example.library.domain.Book;
import com.example.library.domain.LoanStatus;
import com.example.library.dto.BookRequest;
import com.example.library.dto.BookResponse;
import com.example.library.exception.BusinessRuleException;
import com.example.library.exception.ResourceNotFoundException;
import com.example.library.repository.BookRepository;
import com.example.library.repository.LoanRepository;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class BookService {

    private final BookRepository bookRepository;
    private final LoanRepository loanRepository;

    public BookService(BookRepository bookRepository, LoanRepository loanRepository) {
        this.bookRepository = bookRepository;
        this.loanRepository = loanRepository;
    }

    @Transactional(readOnly = true)
    public List<BookResponse> getBooks(String query, boolean onlyAvailable) {
        String normalizedQuery = query == null ? "" : query.trim();
        return bookRepository.searchBooks(normalizedQuery, onlyAvailable).stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public BookResponse getBookById(Long id) {
        return toResponse(findBook(id));
    }

    @Transactional
    public BookResponse createBook(BookRequest request) {
        String normalizedIsbn = request.isbn().trim();
        if (bookRepository.existsByIsbn(normalizedIsbn)) {
            throw new BusinessRuleException("A book with ISBN '" + normalizedIsbn + "' already exists");
        }

        Book book = new Book();
        book.setIsbn(normalizedIsbn);
        book.setTitle(request.title().trim());
        book.setAuthor(request.author().trim());
        book.setCategory(request.category().trim());
        book.setPublicationYear(request.publicationYear());
        book.setTotalCopies(request.totalCopies());
        book.setAvailableCopies(request.totalCopies());

        return toResponse(bookRepository.save(book));
    }

    @Transactional
    public BookResponse updateBook(Long id, BookRequest request) {
        Book book = findBook(id);
        String normalizedIsbn = request.isbn().trim();

        bookRepository.findByIsbn(normalizedIsbn)
                .filter(existing -> !existing.getId().equals(id))
                .ifPresent(existing -> {
                    throw new BusinessRuleException("A book with ISBN '" + normalizedIsbn + "' already exists");
                });

        int checkedOutCount = book.getTotalCopies() - book.getAvailableCopies();
        int newTotalCopies = request.totalCopies();

        if (newTotalCopies < checkedOutCount) {
            throw new BusinessRuleException(
                    "Total copies (" + newTotalCopies + ") cannot be less than currently checked-out copies (" + checkedOutCount + ")"
            );
        }

        book.setIsbn(normalizedIsbn);
        book.setTitle(request.title().trim());
        book.setAuthor(request.author().trim());
        book.setCategory(request.category().trim());
        book.setPublicationYear(request.publicationYear());
        book.setTotalCopies(newTotalCopies);
        book.setAvailableCopies(newTotalCopies - checkedOutCount);

        return toResponse(bookRepository.save(book));
    }

    @Transactional
    public void deleteBook(Long id) {
        Book book = findBook(id);
        if (loanRepository.existsByBookIdAndStatus(id, LoanStatus.ACTIVE)) {
            throw new BusinessRuleException("Cannot delete book while active loans exist");
        }
        bookRepository.delete(book);
    }

    public Book findBook(Long id) {
        return bookRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Book not found with id: " + id));
    }

    private BookResponse toResponse(Book book) {
        return new BookResponse(
                book.getId(),
                book.getIsbn(),
                book.getTitle(),
                book.getAuthor(),
                book.getCategory(),
                book.getPublicationYear(),
                book.getTotalCopies(),
                book.getAvailableCopies(),
                book.getCreatedAt(),
                book.getUpdatedAt()
        );
    }
}