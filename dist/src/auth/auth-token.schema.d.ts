import { Document, Types } from 'mongoose';
export type AuthTokenDocument = AuthToken & Document;
export declare class AuthToken {
    employeeId: Types.ObjectId;
    token: string;
    expiresAt: Date;
    type: string;
    used: boolean;
}
export declare const AuthTokenSchema: import("mongoose").Schema<AuthToken, import("mongoose").Model<AuthToken, any, any, any, (Document<unknown, any, AuthToken, any, import("mongoose").DefaultSchemaOptions> & AuthToken & {
    _id: Types.ObjectId;
} & {
    __v: number;
} & {
    id: string;
}) | (Document<unknown, any, AuthToken, any, import("mongoose").DefaultSchemaOptions> & AuthToken & {
    _id: Types.ObjectId;
} & {
    __v: number;
}), any, AuthToken>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, AuthToken, Document<unknown, {}, AuthToken, {
    id: string;
}, import("mongoose").DefaultSchemaOptions> & Omit<AuthToken & {
    _id: Types.ObjectId;
} & {
    __v: number;
}, "id"> & {
    id: string;
}, {
    employeeId?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId, AuthToken, Document<unknown, {}, AuthToken, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<AuthToken & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    token?: import("mongoose").SchemaDefinitionProperty<string, AuthToken, Document<unknown, {}, AuthToken, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<AuthToken & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    expiresAt?: import("mongoose").SchemaDefinitionProperty<Date, AuthToken, Document<unknown, {}, AuthToken, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<AuthToken & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    type?: import("mongoose").SchemaDefinitionProperty<string, AuthToken, Document<unknown, {}, AuthToken, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<AuthToken & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    used?: import("mongoose").SchemaDefinitionProperty<boolean, AuthToken, Document<unknown, {}, AuthToken, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<AuthToken & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
}, AuthToken>;
