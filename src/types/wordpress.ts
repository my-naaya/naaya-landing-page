export interface WPContent {
    rendered: string;
    protected?: boolean;
}

export interface WPTitle {
    rendered: string;
}

export interface WPMediaDetails {
    file: string;
    sizes: {
        thumbnail: { source_url: string };
        medium: { source_url: string };
        full: { source_url: string };
        [key: string]: { source_url: string };
    };
}

export interface WPEmbedded {
    'wp:featuredmedia'?: Array<{
        id: number;
        source_url: string;
        alt_text: string;
        media_details?: WPMediaDetails;
    }>;
    author?: Array<{
        id: number;
        name: string;
        link: string;
    }>;
}

export interface WPPost {
    id: number;
    date: string;
    slug: string;
    status: string;
    type: string;
    link: string;
    title: WPTitle;
    content: WPContent;
    excerpt: WPContent;
    featured_media: number;
    _embedded?: WPEmbedded;
}

export interface WPPage {
    id: number;
    date: string;
    slug: string;
    status: string;
    type: string;
    link: string;
    title: WPTitle;
    content: WPContent;
    excerpt: WPContent;
}
