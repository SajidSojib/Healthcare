import {
  IQueryConfig,
  IQueryParams,
  IQueryResult,
  PrismaCountArgs,
  PrismaFindManyArgs,
  PrismaModelDelegate,
  PrismaNumberFilter,
  PrismaStringFilter,
  PrismaWhereConditions,
} from "../interface/query.interface";


/**
 * ============================================================
 * 1. SEARCH: ?searchTerm=john
 * ============================================================
 * URL: /doctors?searchTerm=john
 *
 * NORMAL PRISMA
 * const where = {
 *   OR: [
 *     { name: { contains: "john", mode: "insensitive" } },
 *     { email: { contains: "john", mode: "insensitive" } },
 *     { doctorSpecialties: { some: { specialities: { title: { contains: "john", mode: "insensitive" } } } } },
 *   ],
 * };
 * const data  = await prisma.doctor.findMany({ where });
 * const total = await prisma.doctor.count({ where });
 *
 * QUERY BUILDER
 * await new QueryBuilder(prisma.doctor, req.query, {
 *   searchableFields: ["name", "email", "doctorSpecialties.specialities.title"],
 * }).search().execute();
 *
 * The URL only says WHAT to search. The server config says WHERE to search.
 * 1 part  -> { name: filter }
 * 2 parts -> { relation: { field: filter } }                       (to-one)
 * 3 parts -> { relation: { some: { nested: { field: filter } } } } (to-many)
 * All conditions are joined with OR.
 */

/**
 * ============================================================
 * 2. FILTER: plain value (exact match)
 * ============================================================
 * URL: /doctors?gender=MALE&isDeleted=false&experience=5
 *
 * NORMAL PRISMA
 * const where = {
 *   gender: "MALE",
 *   isDeleted: false,   // boolean, not the string "false"
 *   experience: 5,      // number, not the string "5"
 * };
 *
 * QUERY BUILDER
 * await new QueryBuilder(prisma.doctor, req.query, {
 *   filterableFields: ["gender", "isDeleted", "experience"],
 * }).filter().execute();
 *
 * parseFilterValue converts "true"/"false" to booleans and numeric strings to numbers.
 */

/**
 * ============================================================
 * 3. FILTER: range operators
 * ============================================================
 * URL: /doctors?experience[gte]=5&experience[lte]=15&appointmentFee[gt]=500
 *
 * NORMAL PRISMA
 * const where = {
 *   experience: { gte: 5, lte: 15 },
 *   appointmentFee: { gt: 500 },
 * };
 *
 * QUERY BUILDER
 * filterableFields: ["experience", "appointmentFee"]
 *
 * Express parses the brackets into { experience: { gte: "5", lte: "15" } }.
 * parseRangeFilter converts values to numbers and allows only these operators:
 * lt, lte, gt, gte, equals, not, contains, startsWith, endsWith, in, notIn.
 * Anything else is dropped, so users can't inject arbitrary Prisma operators.
 *
 * String operators also work: /doctors?name[startsWith]=Jo
 * -> { name: { startsWith: "Jo" } }  (case-sensitive, no mode)
 */

/**
 * ============================================================
 * 4. FILTER: multiple values (in)
 * ============================================================
 * URL: /doctors?gender=MALE&gender=FEMALE
 *
 * NORMAL PRISMA
 * const where = { gender: { in: ["MALE", "FEMALE"] } };
 *
 * QUERY BUILDER
 * filterableFields: ["gender"]
 *
 * Express turns repeated keys into an array, and parseFilterValue wraps it in { in: [...] }.
 * Explicit form also works: /doctors?gender[in]=MALE&gender[in]=FEMALE
 */

/**
 * ============================================================
 * 5. FILTER: to-one relation (2 parts)
 * ============================================================
 * URL: /doctors?user.status=ACTIVE
 *
 * NORMAL PRISMA
 * const where = { user: { status: "ACTIVE" } };
 *
 * QUERY BUILDER
 * filterableFields: ["user.status"]
 *
 * Builds queryWhere.user = {} if missing, then sets status.
 * Two filters on the same relation (user.status and user.role) merge into one object.
 */

/**
 * ============================================================
 * 6. FILTER: to-many relation (3 parts)
 * ============================================================
 * URL: /doctors?doctorSpecialties.specialities.title=Cardiology
 *
 * NORMAL PRISMA
 * const where = {
 *   doctorSpecialties: { some: { specialities: { title: "Cardiology" } } },
 * };
 *
 * QUERY BUILDER
 * filterableFields: ["doctorSpecialties.specialities.title"]
 *
 * The first hop is assumed to be an array, so `some` is added.
 */

/**
 * ============================================================
 * 7. SERVER-SIDE CONDITIONS: .where()
 * ============================================================
 * Not from the URL. The server forces its own condition.
 *
 * NORMAL PRISMA
 * const where = { isDeleted: false, ...userFilters };
 *
 * QUERY BUILDER
 * .filter().where({ isDeleted: false })
 *
 * deepMerge combines it with what search() and filter() already built,
 * for both query and countQuery.
 */

/**
 * ============================================================
 * 8. EVERYTHING TOGETHER
 * ============================================================
 * URL:
 * /doctors?searchTerm=john&gender=MALE&experience[gte]=5&user.status=ACTIVE
 *         &doctorSpecialties.specialities.title=Cardiology
 *         &sortBy=experience&sortOrder=desc&page=2&limit=10
 *
 * NORMAL PRISMA
 * const where = {
 *   OR: [
 *     { name:  { contains: "john", mode: "insensitive" } },
 *     { email: { contains: "john", mode: "insensitive" } },
 *     { doctorSpecialties: { some: { specialities: { title: { contains: "john", mode: "insensitive" } } } } },
 *   ],
 *   gender: "MALE",
 *   experience: { gte: 5 },
 *   user: { status: "ACTIVE" },
 *   doctorSpecialties: { some: { specialities: { title: "Cardiology" } } },
 * };
 * const data = await prisma.doctor.findMany({
 *   where,
 *   orderBy: { experience: "desc" },
 *   skip: 10,   // (page - 1) * limit
 *   take: 10,
 * });
 * const total = await prisma.doctor.count({ where });
 *
 * QUERY BUILDER
 * const result = await new QueryBuilder(prisma.doctor, req.query, {
 *   searchableFields: ["name", "email", "doctorSpecialties.specialities.title"],
 *   filterableFields: ["gender", "experience", "user.status", "doctorSpecialties.specialities.title"],
 * })
 *   .search()
 *   .filter()
 *   .where({ isDeleted: false })
 *   .sort()
 *   .paginate()
 *   .execute();   // { data, meta: { page, limit, total, totalPages } }
 *
 * Note: in the "normal Prisma" version above, the search `some` and the filter `some`
 * both use the key doctorSpecialties. The search lives inside OR, the filter sits at the top level,
 * so they don't collide.
 */

/**
 * ============================================================
 * LIMITS TO REMEMBER
 * ============================================================
 * - Range operators don't work on dotted keys (user.age[gte]=18 is not parsed).
 * - A 2-part path is always treated as to-one (no `some`).
 * - 4+ part paths are not supported.
 * - Plain filters are exact match; use searchTerm for "contains".
 * - Numeric strings become numbers, so "01712345678" turns into 1712345678.
 * - If filterableFields is empty, every URL param becomes a filter.
 */


export class QueryBuilder<
  T,
  TWhereInput = Record<string, unknown>,
  TInclude = Record<string, unknown>,
> {
  private query: PrismaFindManyArgs;
  private countQuery: PrismaCountArgs;
  private page: number = 1;
  private limit: number = 10;
  private skip: number = 0;
  private sortBy: string = "createdAt";
  private sortOrder: "asc" | "desc" = "desc";
  private selectFields: Record<string, boolean> | undefined;

  constructor(
    private model: PrismaModelDelegate,
    private queryParams: IQueryParams,
    private config: IQueryConfig = {},
  ) {
    this.query = {
      where: {},
      include: {},
      orderBy: {},
      skip: 0,
      take: 10,
    };

    this.countQuery = {
      where: {},
    };
  }

  /**
      /doctors?searchTerm=john

      const where = {
      OR: [
        { name: { contains: searchTerm, mode: "insensitive" } },
        { email: { contains: searchTerm, mode: "insensitive" } },
        { doctorSpecialties: { some: { specialities: { title: { contains: searchTerm, mode: "insensitive" } } } } },
      ],
    };

      const data = await prisma.doctor.findMany({
      where,
    });
    */

  /**
          result = await new QueryBuilder(prisma.doctor, req.query, {
          searchableFields: ["name", "email", "doctorSpecialties.specialities.title"],
        });
   */
  search(): this {
    const { searchTerm } = this.queryParams;
    const { searchableFields } = this.config;
    if (searchTerm && searchableFields && searchableFields.length > 0) {
      const searchConditions: Record<string, unknown>[] = searchableFields.map(
        (field) => {
          if (field.includes(".")) {
            const parts = field.split(".");

            if (parts.length === 2) {
              const [relation, nestedField] = parts;

              const stringFilter: PrismaStringFilter = {
                contains: searchTerm,
                mode: "insensitive" as const,
              };

              return {
                [relation]: {
                  [nestedField]: stringFilter,
                },
              };
            } else if (parts.length === 3) {
              const [relation, nestedRelation, nestedField] = parts;

              const stringFilter: PrismaStringFilter = {
                contains: searchTerm,
                mode: "insensitive" as const,
              };

              return {
                [relation]: {
                  some: {
                    [nestedRelation]: {
                      [nestedField]: stringFilter,
                    },
                  },
                },
              };
            }
          }
          // direct field
          const stringFilter: PrismaStringFilter = {
            contains: searchTerm,
            mode: "insensitive" as const,
          };

          return {
            [field]: stringFilter,
          };
        },
      );

      const whereConditions = this.query.where as PrismaWhereConditions;

      whereConditions.OR = searchConditions;

      const countWhereConditions = this.countQuery
        .where as PrismaWhereConditions;
      countWhereConditions.OR = searchConditions;
    }

    return this;
  }

  filter(): this {
    const { filterableFields } = this.config;
    const excludedField = [
      "searchTerm",
      "page",
      "limit",
      "sortBy",
      "sortOrder",
      "fields",
      "include",
    ];

    const filterParams: Record<string, unknown> = {};

    Object.keys(this.queryParams).forEach((key) => {
      if (!excludedField.includes(key)) {
        filterParams[key] = this.queryParams[key];
      }
    });

    const queryWhere = this.query.where as Record<string, unknown>;
    const countQueryWhere = this.countQuery.where as Record<string, unknown>;

    Object.keys(filterParams).forEach((key) => {
      const value = filterParams[key];

      if (value === undefined || value === "") {
        return;
      }

      const isAllowedField =
        !filterableFields ||
        filterableFields.length === 0 ||
        filterableFields.includes(key);

      if (key.includes(".")) {
        const parts = key.split(".");

        if (filterableFields && !filterableFields.includes(key)) {
          return;
        }

        if (parts.length === 2) {
          const [relation, nestedField] = parts;

          if (!queryWhere[relation]) {
            queryWhere[relation] = {};
            countQueryWhere[relation] = {};
          }

          const queryRelation = queryWhere[relation] as Record<string, unknown>;
          const countRelation = countQueryWhere[relation] as Record<
            string,
            unknown
          >;

          queryRelation[nestedField] = this.parseFilterValue(value);
          countRelation[nestedField] = this.parseFilterValue(value);
          return;
        } else if (parts.length === 3) {
          const [relation, nestedRelation, nestedField] = parts;

          if (!queryWhere[relation]) {
            queryWhere[relation] = {
              some: {},
            };
            countQueryWhere[relation] = {
              some: {},
            };
          }

          const queryRelation = queryWhere[relation] as Record<string, unknown>;
          const countRelation = countQueryWhere[relation] as Record<
            string,
            unknown
          >;

          if (!queryRelation.some) {
            queryRelation.some = {};
          }
          if (!countRelation.some) {
            countRelation.some = {};
          }

          const querySome = queryRelation.some as Record<string, unknown>;
          const countSome = countRelation.some as Record<string, unknown>;

          if (!querySome[nestedRelation]) {
            querySome[nestedRelation] = {};
          }

          if (!countSome[nestedRelation]) {
            countSome[nestedRelation] = {};
          }

          const queryNestedRelation = querySome[nestedRelation] as Record<
            string,
            unknown
          >;
          const countNestedRelation = countSome[nestedRelation] as Record<
            string,
            unknown
          >;

          queryNestedRelation[nestedField] = this.parseFilterValue(value);
          countNestedRelation[nestedField] = this.parseFilterValue(value);

          return;
        }
      }
      if (!isAllowedField) {
        return;
      }

      // Range filter parsing
      if (
        typeof value === "object" &&
        value !== null &&
        !Array.isArray(value)
      ) {
        queryWhere[key] = this.parseRangeFilter(
          value as Record<string, string | number>,
        );
        countQueryWhere[key] = this.parseRangeFilter(
          value as Record<string, string | number>,
        );
        return;
      }

      //direct value parsing
      queryWhere[key] = this.parseFilterValue(value);
      countQueryWhere[key] = this.parseFilterValue(value);
    });
    return this;
  }

  paginate(): this {
    const page = Number(this.queryParams.page) || 1;
    const limit = Number(this.queryParams.limit) || 10;

    this.page = page;
    this.limit = limit;
    this.skip = (page - 1) * limit;

    this.query.skip = this.skip;
    this.query.take = this.limit;

    return this;
  }

  sort(): this {
    const sortBy = this.queryParams.sortBy || "createdAt";
    const sortOrder = this.queryParams.sortOrder === "asc" ? "asc" : "desc";

    this.sortBy = sortBy;
    this.sortOrder = sortOrder;

    // /doctors?sortBy=user.name&sortOrder=asc => orderBy: { user: { name: 'asc' } }

    if (sortBy.includes(".")) {
      const parts = sortBy.split(".");

      if (parts.length === 2) {
        const [relation, nestedField] = parts;

        this.query.orderBy = {
          [relation]: {
            [nestedField]: sortOrder,
          },
        };
      } else if (parts.length === 3) {
        const [relation, nestedRelation, nestedField] = parts;

        this.query.orderBy = {
          [relation]: {
            [nestedRelation]: {
              [nestedField]: sortOrder,
            },
          },
        };
      } else {
        this.query.orderBy = {
          [sortBy]: sortOrder,
        };
      }
    } else {
      this.query.orderBy = {
        [sortBy]: sortOrder,
      };
    }
    return this;
  }

  fields(): this {
    const fieldsParam = this.queryParams.fields;
    // /doctors?fields=id,name,user => select: { id: true, name: true, user: { select: { name: true } } }

    //no nested field selection for now, only direct fields
    if (fieldsParam && typeof fieldsParam === "string") {
      const fieldsArray = fieldsParam?.split(",").map((field) => field.trim());
      this.selectFields = {};

      fieldsArray?.forEach((field) => {
        if (this.selectFields) {
          this.selectFields[field] = true;
        }
      });

      this.query.select = this.selectFields as Record<
        string,
        boolean | Record<string, unknown>
      >;

      delete this.query.include;
    }
    return this;
  }

  include(relation: TInclude): this {
    if (this.selectFields) {
      return this;
    }

    //if fields method is, include method will be ignored to prevent conflict between select and include
    this.query.include = {
      ...(this.query.include as Record<string, unknown>),
      ...(relation as Record<string, unknown>),
    };

    return this;
  }

  dynamicInclude(
    includeConfig: Record<string, unknown>,
    defaultInclude?: string[],
  ): this {
    if (this.selectFields) {
      return this;
    }

    const result: Record<string, unknown> = {};

    defaultInclude?.forEach((field) => {
      if (includeConfig[field]) {
        result[field] = includeConfig[field];
      }
    });

    const includeParam = this.queryParams.include as string | undefined;

    if (includeParam && typeof includeParam === "string") {
      const requestedRelations = includeParam
        .split(",")
        .map((relation) => relation.trim());

      requestedRelations.forEach((relation) => {
        if (includeConfig[relation]) {
          result[relation] = includeConfig[relation];
        }
      });
    }

    this.query.include = {
      ...(this.query.include as Record<string, unknown>),
      ...result,
    };

    return this;
  }

  where(condition: TWhereInput): this {
    this.query.where = this.deepMerge(
      this.query.where as Record<string, unknown>,
      condition as Record<string, unknown>,
    );

    this.countQuery.where = this.deepMerge(
      this.countQuery.where as Record<string, unknown>,
      condition as Record<string, unknown>,
    );

    return this;
  }

  async execute(): Promise<IQueryResult<T>> {
    const [total, data] = await Promise.all([
      this.model.count(
        this.countQuery as Parameters<typeof this.model.count>[0],
      ),
      this.model.findMany(
        this.query as Parameters<typeof this.model.findMany>[0],
      ),
    ]);

    const totalPages = Math.ceil(total / this.limit);

    return {
      data: data as T[],
      meta: {
        page: this.page,
        limit: this.limit,
        total,
        totalPages,
      },
    };
  }

  async count(): Promise<number> {
    return await this.model.count(
      this.countQuery as Parameters<typeof this.model.count>[0],
    );
  }

  getQuery(): PrismaFindManyArgs {
    return this.query;
  }

  private deepMerge(
    target: Record<string, unknown>,
    source: Record<string, unknown>,
  ): Record<string, unknown> {
    const result = { ...target };

    for (const key in source) {
      if (
        source[key] &&
        typeof source[key] === "object" &&
        !Array.isArray(source[key])
      ) {
        if (
          result[key] &&
          typeof result[key] === "object" &&
          !Array.isArray(result[key])
        ) {
          result[key] = this.deepMerge(
            result[key] as Record<string, unknown>,
            source[key] as Record<string, unknown>,
          );
        } else {
          result[key] = source[key];
        }
      } else {
        result[key] = source[key];
      }
    }
    return result;
  }

  private parseFilterValue(value: unknown): unknown {
    if (value === "true") {
      return true;
    }
    if (value === "false") {
      return false;
    }

    if (typeof value === "string" && !isNaN(Number(value)) && value != "") {
      return Number(value);
    }

    if (Array.isArray(value)) {
      return { in: value.map((item) => this.parseFilterValue(item)) };
    }

    return value;
  }

  private parseRangeFilter(
    value: Record<string, string | number>,
  ): PrismaNumberFilter | PrismaStringFilter | Record<string, unknown> {
    const rangeQuery: Record<string, string | number | (string | number)[]> =
      {};

    Object.keys(value).forEach((operator) => {
      const operatorValue = value[operator];

      const parsedValue: string | number =
        typeof operatorValue === "string" && !isNaN(Number(operatorValue))
          ? Number(operatorValue)
          : operatorValue;

      switch (operator) {
        case "lt":
        case "lte":
        case "gt":
        case "gte":
        case "equals":
        case "not":
        case "contains":
        case "startsWith":
        case "endsWith":
          rangeQuery[operator] = parsedValue;
          break;

        case "in":
        case "notIn":
          if (Array.isArray(operatorValue)) {
            rangeQuery[operator] = operatorValue;
          } else {
            rangeQuery[operator] = [parsedValue];
          }
          break;
        default:
          break;
      }
    });

    return Object.keys(rangeQuery).length > 0 ? rangeQuery : value;
  }
}
