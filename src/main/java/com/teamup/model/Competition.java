package com.teamup.model;
public final class Competition {
    private final long id;
    private final String name;
    private final String category;
    private final String deadline;
    private final String description;
    public Competition(long id, String name, String category, String deadline, String description) {
        this.id = id;
        this.name = name;
        this.category = category;
        this.deadline = deadline;
        this.description = description;
    }
    public long getId() { return id; }
    public String getName() { return name; }
    public String getCategory() { return category; }
    public String getDeadline() { return deadline; }
    public String getDescription() { return description; }
    }
