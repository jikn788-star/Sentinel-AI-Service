package com.sentinel.business;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.testcontainers.containers.PostgreSQLContainer;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;
import org.testcontainers.utility.DockerImageName;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * Real PostgreSQL 17 + pgvector integration test. Skipped automatically when
 * Docker is unavailable.
 */
@SpringBootTest
@Testcontainers(disabledWithoutDocker = true)
class PostgresMigrationIT {

    @Container
    static final PostgreSQLContainer<?> POSTGRES = new PostgreSQLContainer<>(
            DockerImageName.parse("pgvector/pgvector:1.0.0-pg17").asCompatibleSubstituteFor("postgres")
    )
            .withDatabaseName("sentinel_ai")
            .withUsername("sentinel_app")
            .withPassword(java.util.UUID.randomUUID().toString());

    @DynamicPropertySource
    static void registerDatasource(DynamicPropertyRegistry registry) {
        registry.add("spring.datasource.url", POSTGRES::getJdbcUrl);
        registry.add("spring.datasource.username", POSTGRES::getUsername);
        registry.add("spring.datasource.password", POSTGRES::getPassword);
    }

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @Test
    void flywayMigrationRunsOnPostgres17WithPgvector() {
        String version = jdbcTemplate.queryForObject("select version()", String.class);
        assertThat(version).contains("PostgreSQL 17");

        Integer vectorExtensionCount = jdbcTemplate.queryForObject(
                "select count(*) from pg_extension where extname = 'vector'",
                Integer.class
        );
        assertThat(vectorExtensionCount).isEqualTo(1);

        Integer metadataTableCount = jdbcTemplate.queryForObject(
                "select count(*) from information_schema.tables " +
                        "where table_schema = 'public' and table_name = 'platform_metadata'",
                Integer.class
        );
        assertThat(metadataTableCount).isEqualTo(1);

        String baseline = jdbcTemplate.queryForObject(
                "select meta_value from platform_metadata where meta_key = 'schema_baseline'",
                String.class
        );
        assertThat(baseline).isEqualTo("B01");
    }
}
