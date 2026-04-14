package com.oasys.security.user;

public class UserSummaryDto {
    private Integer id;
    private String firstname;
    private String lastname;
    private String email;
    private Role role; // or status
    private  String status;

    public UserSummaryDto(Integer id, String firstname, String lastname, String email,String status, Role role) {
        this.id = id;
        this.firstname = firstname;
        this.lastname = lastname;
        this.email = email;
        this.status = status;
        this.role = role;
    }

    // Getters (and optionally setters)
    public Integer getId() {
        return id;
    }

    public String getFirstname() {
        return firstname;
    }

    public String getLastname() {
        return lastname;
    }

    public String getEmail() {
        return email;
    }

    public Role getRole() {
        return role;
    }
    public String getStatus() {return status;   }
}
