export enum RelationshipType {
  DOCUMENTED_BY = 'documented_by',
  REFERENCES = 'references',
  RELATED_TO = 'related_to',
  BLOCKED_BY = 'blocked_by',
  IMPLEMENTS = 'implements',
}

export type EntityType = 'jira' | 'confluence';

export interface Relationship {
  type: RelationshipType;
  sourceId: string;
  targetId: string;
  sourceType: EntityType;
  targetType: EntityType;
  confidence: number;
}

export class RelationshipModel implements Relationship {
  public type: RelationshipType;
  public sourceId: string;
  public targetId: string;
  public sourceType: EntityType;
  public targetType: EntityType;
  public confidence: number;

  constructor(data: Partial<Relationship> = {}) {
    this.type = data.type || RelationshipType.RELATED_TO;
    this.sourceId = data.sourceId || '';
    this.targetId = data.targetId || '';
    this.sourceType = data.sourceType || 'jira';
    this.targetType = data.targetType || 'confluence';
    this.confidence = data.confidence || 0.5;
  }

  /**
   * Validates the Relationship data
   */
  public validate(): void {
    // Type must be valid RelationshipType enum value
    if (!Object.values(RelationshipType).includes(this.type)) {
      throw new Error(`type must be one of: ${Object.values(RelationshipType).join(', ')}`);
    }

    // SourceId and targetId must be non-empty strings
    if (!this.sourceId || typeof this.sourceId !== 'string' || this.sourceId.trim().length === 0) {
      throw new Error('sourceId must be a non-empty string');
    }

    if (!this.targetId || typeof this.targetId !== 'string' || this.targetId.trim().length === 0) {
      throw new Error('targetId must be a non-empty string');
    }

    // SourceType and targetType must be valid values
    if (!['jira', 'confluence'].includes(this.sourceType)) {
      throw new Error('sourceType must be either "jira" or "confluence"');
    }

    if (!['jira', 'confluence'].includes(this.targetType)) {
      throw new Error('targetType must be either "jira" or "confluence"');
    }

    // Confidence must be between 0 and 1
    if (typeof this.confidence !== 'number' || this.confidence < 0 || this.confidence > 1) {
      throw new Error('confidence must be a number between 0 and 1');
    }
  }

  /**
   * Converts to plain object for JSON serialization
   */
  public toJSON(): Relationship {
    return {
      type: this.type,
      sourceId: this.sourceId,
      targetId: this.targetId,
      sourceType: this.sourceType,
      targetType: this.targetType,
      confidence: this.confidence,
    };
  }

  /**
   * Creates Relationship from JSON data
   */
  public static fromJSON(data: any): RelationshipModel {
    const relationship = new RelationshipModel();
    
    relationship.type = data.type || RelationshipType.RELATED_TO;
    relationship.sourceId = data.sourceId || '';
    relationship.targetId = data.targetId || '';
    relationship.sourceType = data.sourceType || 'jira';
    relationship.targetType = data.targetType || 'confluence';
    relationship.confidence = data.confidence || 0.5;

    return relationship;
  }

  /**
   * Creates a relationship between two entities
   */
  public static create(
    sourceId: string,
    targetId: string,
    sourceType: EntityType,
    targetType: EntityType,
    type: RelationshipType = RelationshipType.RELATED_TO,
    confidence: number = 0.5
  ): RelationshipModel {
    return new RelationshipModel({
      sourceId,
      targetId,
      sourceType,
      targetType,
      type,
      confidence,
    });
  }

  /**
   * Checks if this relationship connects the given entities
   */
  public connects(entity1Id: string, entity2Id: string): boolean {
    return (this.sourceId === entity1Id && this.targetId === entity2Id) ||
           (this.sourceId === entity2Id && this.targetId === entity1Id);
  }

  /**
   * Gets the other entity ID in this relationship
   */
  public getOtherEntityId(entityId: string): string | null {
    if (this.sourceId === entityId) {
      return this.targetId;
    }
    if (this.targetId === entityId) {
      return this.sourceId;
    }
    return null;
  }

  /**
   * Checks if this relationship involves the given entity
   */
  public involves(entityId: string): boolean {
    return this.sourceId === entityId || this.targetId === entityId;
  }
}
