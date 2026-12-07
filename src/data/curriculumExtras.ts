import {
  FeatureMatrixRow,
  PriorityItem,
  ProjectItem,
  ReferenceLink,
  VersionGuideRow,
} from '../types/curriculum';

export const CURRICULUM_META = {
  title: 'MySQL Developer Curriculum: Beginner to Advanced and Expert',
  scope:
    'MySQL skills required to develop database-driven applications, design schemas, write efficient SQL, implement business logic, integrate Java applications, and optimize database interactions.',
  excluded:
    'MySQL history, DBA administration, server installation theory, backup administration, replication administration, cluster management and infrastructure operations.',
  verificationDate: '7 December 2026',
  releaseContext:
    'As of the verification date, the official documentation identifies MySQL 9.7.4.1 and 8.4.13.1 update builds. MySQL has separate LTS and Innovation release tracks.',
  recommendedSetup:
    'MySQL 8.4 LTS and 9.7 LTS. Use 8.0 documentation when studying feature introductions and older application compatibility.',
  targetOutcome:
    'The target should be a developer who can independently design a relational schema, write complex SQL, implement transactional business functionality, integrate MySQL with Java/Spring, diagnose inefficient queries, and develop applications that remain correct under concurrent access.',
};

export const MYSQL_VERSIONS_TO_LEARN: VersionGuideRow[] = [
  {
    version: 'MySQL 5.7',
    requirement:
      'Understand legacy SQL, JSON, generated columns and application compatibility',
    priority: 'Low',
  },
  {
    version: 'MySQL 8.0',
    requirement:
      'Learn modern SQL features, CTEs, window functions, JSON and indexing',
    priority: 'Essential',
  },
  {
    version: 'MySQL 8.4 LTS',
    requirement:
      'Learn production-oriented development and compatibility',
    priority: 'Essential',
  },
  {
    version: 'MySQL 9.7 LTS',
    requirement:
      'Learn the newer LTS capabilities and current SQL functionality',
    priority: 'Primary target',
  },
  {
    version: 'MySQL 26.10 Innovation',
    requirement:
      'Explore features available in the newer Innovation branch',
    priority: 'Optional / specialist',
  },
];

export const FEATURE_MATRIX: FeatureMatrixRow[] = [
  { feature: 'Basic SQL', v57: 'Yes', v80: 'Yes', v84: 'Yes', v97: 'Yes', v2610: 'Yes' },
  { feature: 'Joins', v57: 'Yes', v80: 'Yes', v84: 'Yes', v97: 'Yes', v2610: 'Yes' },
  { feature: 'Subqueries', v57: 'Yes', v80: 'Yes', v84: 'Yes', v97: 'Yes', v2610: 'Yes' },
  { feature: 'JSON data type', v57: 'Yes', v80: 'Yes', v84: 'Yes', v97: 'Yes', v2610: 'Yes' },
  { feature: 'Generated columns', v57: 'Yes', v80: 'Yes', v84: 'Yes', v97: 'Yes', v2610: 'Yes' },
  { feature: 'CTEs', v57: 'No', v80: 'Yes', v84: 'Yes', v97: 'Yes', v2610: 'Yes' },
  { feature: 'Recursive CTEs', v57: 'No', v80: 'Yes', v84: 'Yes', v97: 'Yes', v2610: 'Yes' },
  { feature: 'Window functions', v57: 'No', v80: 'Yes', v84: 'Yes', v97: 'Yes', v2610: 'Yes' },
  { feature: 'Enforced CHECK constraints', v57: 'No', v80: '8.0.16+', v84: 'Yes', v97: 'Yes', v2610: 'Yes' },
  { feature: 'Functional indexes', v57: 'No', v80: '8.0.13+', v84: 'Yes', v97: 'Yes', v2610: 'Yes' },
  { feature: 'Invisible indexes', v57: 'No', v80: 'Yes', v84: 'Yes', v97: 'Yes', v2610: 'Yes' },
  { feature: 'Roles', v57: 'No', v80: 'Yes', v84: 'Yes', v97: 'Yes', v2610: 'Yes' },
  { feature: 'EXPLAIN ANALYZE', v57: 'No', v80: '8.0.18+', v84: 'Yes', v97: 'Yes', v2610: 'Yes' },
  { feature: 'JSON_TABLE', v57: 'No', v80: 'Yes', v84: 'Yes', v97: 'Yes', v2610: 'Yes' },
  { feature: 'INTERSECT / EXCEPT', v57: 'No', v80: '8.0.31+', v84: 'Yes', v97: 'Yes', v2610: 'Yes' },
  { feature: 'Modern InnoDB features', v57: 'Limited', v80: 'Yes', v84: 'Yes', v97: 'Yes', v2610: 'Yes' },
  { feature: 'VECTOR data type', v57: 'No', v80: 'No', v84: 'No', v97: 'Documented', v2610: 'Check 26.10 manual' },
  { feature: 'JSON duality views', v57: 'No', v80: 'No', v84: 'No', v97: 'Documented', v2610: 'Check 26.10 manual' },
];

export const FEATURE_MATRIX_DISCLAIMER =
  'This is a major-version learning matrix, not a guarantee that every minor release, edition, deployment provider or compatibility layer supports every feature. Verify the precise server manual before using version-sensitive functionality.';

export const RECOMMENDED_PROJECTS: ProjectItem[] = [
  {
    id: 'proj-1',
    level: 'Beginner',
    title: 'Student Management',
    requiredKnowledge: 'Tables, types, CRUD, constraints',
  },
  {
    id: 'proj-2',
    level: 'Beginner',
    title: 'Employee Management',
    requiredKnowledge: 'Joins, relationships, aggregates',
  },
  {
    id: 'proj-3',
    level: 'Intermediate',
    title: 'Inventory Management',
    requiredKnowledge: 'Transactions, indexes, joins',
  },
  {
    id: 'proj-4',
    level: 'Intermediate',
    title: 'Banking Application',
    requiredKnowledge: 'ACID, concurrency, locking',
  },
  {
    id: 'proj-5',
    level: 'Intermediate',
    title: 'Sales Reporting',
    requiredKnowledge: 'CTEs, window functions, aggregates',
  },
  {
    id: 'proj-6',
    level: 'Intermediate',
    title: 'User and Role Management',
    requiredKnowledge: 'Relationships, constraints, security',
  },
  {
    id: 'proj-7',
    level: 'Advanced',
    title: 'Invoice Processing',
    requiredKnowledge: 'Stored procedures, transactions, JSON',
  },
  {
    id: 'proj-8',
    level: 'Advanced',
    title: 'Multi-tenant Application',
    requiredKnowledge: 'Tenant-aware schema, indexes, security',
  },
  {
    id: 'proj-9',
    level: 'Advanced',
    title: 'Large Reporting Application',
    requiredKnowledge: 'EXPLAIN, query tuning, pagination',
  },
  {
    id: 'proj-10',
    level: 'Advanced',
    title: 'Enterprise Approval Workflow',
    requiredKnowledge: 'Transactions, concurrency, audit design',
  },
  {
    id: 'proj-11',
    level: 'Expert',
    title: 'High-volume Invoice Engine',
    requiredKnowledge: 'Query optimization, locking, batch processing',
  },
  {
    id: 'proj-12',
    level: 'Expert',
    title: 'CDC Integration Application',
    requiredKnowledge: 'Binary logs, Kafka, event processing',
  },
  {
    id: 'proj-13',
    level: 'Expert',
    title: 'Enterprise Data Platform',
    requiredKnowledge: 'Data modeling, migrations, performance',
  },
];

export const COMPLETION_REQUIREMENTS: string[] = [
  'Explain the concept.',
  'Write the SQL independently.',
  'Identify relevant MySQL version requirements.',
  'Implement the functionality in a Java application.',
  'Test positive, negative and boundary conditions.',
  'Understand execution-plan implications.',
  'Identify data-integrity risks.',
  'Demonstrate performance and correctness.',
];

export const OFFICIAL_REFERENCES: ReferenceLink[] = [
  {
    category: 'MySQL Server documentation',
    title: 'MySQL 9.7 Reference Manual',
    url: 'https://dev.mysql.com/doc/refman/9.7/en/',
  },
  {
    category: 'MySQL Server documentation',
    title: 'MySQL 8.4 Reference Manual',
    url: 'https://dev.mysql.com/doc/refman/8.4/en/',
  },
  {
    category: 'MySQL Server documentation',
    title: 'MySQL 9.7 Release Notes',
    url: 'https://dev.mysql.com/doc/relnotes/mysql/9.7/en/',
  },
  {
    category: 'MySQL Server documentation',
    title: 'MySQL 8.4 Release Notes',
    url: 'https://dev.mysql.com/doc/relnotes/mysql/8.4/en/',
  },
  {
    category: 'MySQL Server documentation',
    title: 'MySQL LTS and Innovation Release Model',
    url: 'https://dev.mysql.com/doc/refman/9.7/en/mysql-releases.html',
  },
  {
    category: 'Java application development',
    title: 'MySQL Connector/J Developer Guide',
    url: 'https://dev.mysql.com/doc/connector-j/en/',
  },
  {
    category: 'Java application development',
    title: 'Connector/J Overview',
    url: 'https://dev.mysql.com/doc/connector-j/en/connector-j-overview.html',
  },
];

export const FINAL_LEARNING_PRIORITY: PriorityItem[] = [
  { priority: 1, subject: 'Data types, table design and relationships' },
  { priority: 2, subject: 'SQL, CRUD, joins and aggregate queries' },
  { priority: 3, subject: 'Constraints and relational integrity' },
  { priority: 4, subject: 'Subqueries, CTEs and window functions' },
  { priority: 5, subject: 'Indexing and query optimization' },
  { priority: 6, subject: 'Transactions, isolation and locking' },
  { priority: 7, subject: 'JSON and stored programs' },
  { priority: 8, subject: 'JDBC, Connector/J, Spring JDBC and JPA' },
  { priority: 9, subject: 'Database migrations and integration testing' },
  { priority: 10, subject: 'Advanced InnoDB, execution plans and concurrency' },
  { priority: 11, subject: 'Multi-tenancy, large-volume data and application architecture' },
  { priority: 12, subject: 'Vector, CDC and other specialist functionality' },
];
