export interface Announcement {
  ID: string;
  Title: string;
  Category: string;
  Date: string;
  Description: string;
  File_URL: string;
}

export interface NewsItem {
  ID: string;
  Title: string;
  Date: string;
  Content: string;
  Image_URL: string;
}

export interface Teacher {
  ID: string;
  Name: string;
  Role: string;
  Photo_URL: string;
}

export interface GalleryItem {
  ID: string;
  Title: string;
  Category: string;
  Image_URL: string;
}

export interface SchoolDatabase {
  announcements: Announcement[];
  news: NewsItem[];
  teachers: Teacher[];
  gallery: GalleryItem[];
}

export type TableName = "Announcements" | "News" | "Teachers" | "Gallery";

export interface SpreadsheetInfo {
  id: string;
  name: string;
  url: string;
}
