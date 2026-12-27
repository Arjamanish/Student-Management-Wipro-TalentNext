package com.studenthub.marksservice.controller;

import com.studenthub.marksservice.dto.EnrichedMarksDto;
import com.studenthub.marksservice.entity.MarksRecord;
import com.studenthub.marksservice.service.MarksService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/marks")
@CrossOrigin(origins = "*")
public class MarksController {

    private final MarksService service;

    public MarksController(MarksService service) {
        this.service = service;
    }

    @GetMapping
    public ResponseEntity<List<MarksRecord>> getAllMarks() {
        return ResponseEntity.ok(service.findAll());
    }

    @PostMapping
    public ResponseEntity<MarksRecord> addMarks(@Valid @RequestBody MarksRecord record) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.create(record));
    }

    @GetMapping("/student/{studentId}/details")
    public ResponseEntity<List<EnrichedMarksDto>> getStudentMarksWithDetails(@PathVariable Long studentId) {
        return ResponseEntity.ok(service.getEnrichedMarksForStudent(studentId));
    }
}
