export interface TrackerConfig {
    posthogEnabled: boolean;
    posthogUserIdField: string;
    ga4Ids: string[];
    ga4Lowercase: boolean;
    ga4UserIdField: string;
    ga4ConsentDefaults: 'denied' | null;
    googleAdsId: string | null;
    customerioEnabled: boolean;
    customerioSiteId: string | null;
    customerioUserIdField: string;
    customerioAutoPageview: boolean;
    devMode: boolean;
}
export declare function getConfig(): TrackerConfig;
