import { OrdinalVDXFObjectReservedData } from "../../../constants/ordinals/types";
import { SerializableDataEntity, SerializableEntity } from "../../../utils/types/SerializableEntity";
import { OrdinalVDXFObject, OrdinalVDXFObjectInterfaceTemplate } from "./OrdinalVDXFObject";
export declare class SerializableEntityOrdinalVDXFObject<TData extends SerializableEntity = OrdinalVDXFObjectReservedData> extends OrdinalVDXFObject<TData> implements SerializableDataEntity {
    data: TData;
    entity: new (...args: any[]) => TData;
    constructor(request: OrdinalVDXFObjectInterfaceTemplate<TData>, entity: new (...args: any[]) => TData);
    getDataByteLength(): number;
    toDataBuffer(): Buffer;
    fromDataBuffer(buffer: Buffer, rootSystemName?: string): void;
}
