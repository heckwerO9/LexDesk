# Legal Case Management System - Java Edition

## Overview

A complete, professional Legal Case Management System built with Spring Boot 3, Java 17, MySQL, and Thymeleaf. This system helps law firms, advocates, legal assistants, and administrators manage cases, clients, hearings, and documents through a centralized web platform.

## Technology Stack

### Backend
- **Java**: 17 or 21
- **Spring Boot**: 3.x
- **Spring MVC**: MVC framework
- **Spring Data JPA**: Database communication
- **Hibernate**: ORM
- **Spring Security**: Authentication and authorization

### Frontend
- **HTML5**: Markup structure
- **CSS3**: Styling
- **JavaScript**: Interactivity
- **Bootstrap 5**: UI framework
- **Thymeleaf**: Server-side template engine

### Database
- **MySQL 8**: Relational database
- **Spring Data JPA**: JPA implementation
- **Hibernate**: ORM mapping

### Build and Tools
- **Maven**: Build automation
- **Maven Wrapper**: `mvnw.cmd` for running without global Maven installation

### Server
- **Embedded Apache Tomcat**: Web server

## Project Structure

```
LegalCaseManagementJava/
├── src/
│   ├── main/
│   │   ├── java/com/legalcasemanagement/
│   │   │   ├── config/          # Security configuration
│   │   │   ├── controller/      # REST and page controllers
│   │   │   ├── service/         # Business logic services
│   │   │   ├── repository/      # Data access repositories
│   │   │   ├── entity/          # Database entity classes
│   │   │   ├── dto/             # Data transfer objects
│   │   │   ├── security/        # Security components
│   │   │   ├── exception/       # Exception handling
│   │   │   └── LegalCaseManagementApplication.java
│   │   └── resources/
│   │       ├── templates/       # Thymeleaf HTML templates
│   │       ├── static/
│   │       │   ├── css/         # Stylesheets
│   │       │   ├── js/          # JavaScript files
│   │       │   └── images/      # Images
│   │       ├── application.properties  # Configuration
│   │       └── uploads/         # Uploaded files directory
│   └── test/                    # Test directory
├── mvnw                       # Maven wrapper script (Unix)
├── mvnw.cmd                   # Maven wrapper script (Windows)
├── pom.xml                    # Maven project configuration
├── .gitignore                 # Git ignore rules
├── README.md                  # Project documentation
└── database/                  # Database schema files
```

## Getting Started

### Prerequisites

- **Java 17 or 21** installed on your system
- **MySQL 8** server running
- **Maven** installed (or use the included Maven wrapper)

### Installation

1. **Install Java**: Download and install Java 17 or 21 from Oracle or OpenJDK
2. **Install MySQL**: Install MySQL 8 server and start it
3. **Create Database**: 
   ```sql
   CREATE DATABASE legal_case_management;
   ```
4. **Configure Database**: Update `src/main/resources/application.properties` with your MySQL credentials:
   ```
   spring.datasource.url=jdbc:mysql://localhost:3306/legal_case_management
   spring.datasource.username=your_username
   spring.datasource.password=your_password
   ```

### Running the Application

#### Using Maven Wrapper (Windows):
```
mvnw.cmd spring-boot:run
```

#### Using Maven:
```
mvn spring-boot:run
```

#### Alternative: Run from IDE
- Import the project as a Maven project in your IDE (IntelliJ IDEA, Eclipse, VS Code)
- Run `LegalCaseManagementApplication.main()` as a Java application

### Access the Application

- **URL**: `http://localhost:8080`
- **Login Credentials**:
  - Username: `admin`
  - Password: `admin123`

## Default Accounts

### Admin Account (Created Automatically)
- **Username**: `admin`
- **Password**: `admin123`
- **Role**: ADMIN

### Default Staff Account
- **Username**: `staff`
- **Password**: `staff123`
- **Role**: STAFF

### Default Advocate Account
- **Username**: `advocate`
- **Password**: `advocate123`
- **Role**: ADVOCATE

These accounts are created automatically on first startup through the `DatabaseInitializer` component.

## Features

### Authentication & Security
- Login page with secure password hashing (BCrypt)
- Role-based authorization (ADMIN, ADVOCATE, STAFF)
- Session management
- Protected pages require authentication
- Invalid login handling with error messages

### Case Management
- Add new cases with auto-generated case numbers
- View case details
- Edit case information
- Delete cases with confirmation
- Search cases by case number, title, client name
- Filter cases by status (PENDING, ACTIVE, HEARING, CLOSED, DISMISSED)
- Sort cases by various fields
- Pagination support

### Client Management
- Add new clients
- Edit client information
- Delete clients (with validation for associated cases)
- View client details
- Search clients by name

### Hearing Management
- Schedule hearings for cases
- Update hearing information
- Delete hearings
- View hearing history
- Upcoming hearings list
- Past hearings list

### Document Management
- Upload documents (PDF, DOC, DOCX, JPG, PNG)
- Download documents
- View document details
- Delete documents
- Associate documents with cases
- File size validation (max 10MB)
- Allowed file type validation

### Dashboard
- Total cases statistic (database-driven)
- Active cases statistic
- Closed cases statistic
- Pending cases statistic
- Upcoming hearings statistic
- Total clients statistic
- Pending documents statistic
- Case status distribution chart
- Recent cases list
- Upcoming hearings list
- Recent activity section

### Search Functionality
- Global search for case number, case title, client name, advocate name, court name
- Filters for case status, case type, filing date, hearing date

## Database Design

### Tables

1. **users**: User accounts with username, email, password, role
2. **clients**: Client information (name, email, phone, address, client type)
3. **cases**: Case records (case number, title, type, client, status, etc.)
4. **hearings**: Hearing schedules (date, time, court, judge, purpose, outcome)
5. **documents**: Document storage (file name, type, path, associated case)
6. **activity_logs**: Audit trail of user actions

### Relationships
- A Client can have multiple Cases (One-to-Many)
- A Case has one Client (Many-to-One)
- A Case can have multiple Hearings (One-to-Many)
- A Case can have multiple Documents (One-to-Many)
- Activity logs reference users and entities for auditing

Hibernate manages the schema automatically with `spring.jpa.hibernate.ddl-auto=update`.

## Configuration

### Environment Variables

The application uses environment variables for database configuration:

```
DB_URL=jdbc:mysql://localhost:3306/legal_case_management
DB_USERNAME=root
DB_PASSWORD=your_password
```

### application.properties

Default configuration:
```properties
spring.application.name=legal-case-management
server.port=8080
spring.datasource.url=jdbc:mysql://localhost:3306/legal_case_management?createDatabaseIfNotExist=true
spring.datasource.username=root
spring.datasource.password=root
spring.datasource.hikari.maximum-pool-size=10
spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true
spring.jpa.properties.hibernate.dialect=org.hibernate.dialect.MySQL8Dialect
spring.servlet.multipart.max-file-size=10MB
spring.servlet.multipart.max-request-size=10MB
spring.thymeleaf.cache=false
```

## Running the Application

### Windows

```cmd
mvnw.cmd spring-boot:run
```

Or with Maven:
```cmd
mvn spring-boot:run
```

The application will start on `http://localhost:8080`.

### Logging In

1. Open your browser and navigate to `http://localhost:8080/login`
2. Enter username: `admin` and password: `admin123`
3. Click Login

Upon first login, the dashboard will display statistics based on the database data.

## Testing

The project includes tests for services and controllers. To run tests:

```cmd
mvnw.cmd test
```

## Development

### Adding New Features

1. Create the necessary entity class
2. Create the repository interface
3. Create the service class
4. Create the controller class
5. Create the Thymeleaf template
6. Update navigation as needed

### Database Migrations

For production deployments, consider using Flyway or Liquibase for database migrations. During development, Hibernate's `ddl-auto=update` handles schema evolution.

## Future Enhancements

- PDF case report generation
- Advanced reporting and analytics
- Email notifications for hearing dates
- Integration with digital signature services
- Mobile responsiveness improvements
- Multi-tenancy for law firm isolation