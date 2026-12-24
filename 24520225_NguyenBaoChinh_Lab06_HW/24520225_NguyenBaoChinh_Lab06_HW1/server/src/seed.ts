import { Post } from './models/Post.js';
import { Story } from './models/Story.js';

export async function seedInitialEvidenceIfEmpty(): Promise<void> {
  const [postCount, storyCount] = await Promise.all([
    Post.countDocuments(),
    Story.countDocuments(),
  ]);

  if (storyCount === 0) {
    await Story.insertMany([
      {
        authorUid: 'seed_reporter_1',
        authorName: 'S3T Field Observer',
        title: 'Timeline Log #01: Incident Report Filed',
        incidentLocation: 'District 1, HCMC',
        mediaUrl: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=900&q=80',
        mediaAlt: 'Legal gavel and case documentation on a dark wooden desk',
        severity: 'verified',
      },
      {
        authorUid: 'seed_reporter_2',
        authorName: 'Community Witness',
        title: 'Public Solidarity Gathering Update',
        incidentLocation: 'Thu Duc Campus Area',
        mediaUrl: 'https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=900&q=80',
        mediaAlt: 'Community advocates collaborating around a table with notebooks',
        severity: 'urgent',
      },
      {
        authorUid: 'seed_reporter_3',
        authorName: 'Digital Archive Team',
        title: 'Signed Media Checksum Verification',
        incidentLocation: 'Verified Evidence Vault',
        mediaUrl: 'https://images.unsplash.com/photo-1450101499163-c8848c66ca85?auto=format&fit=crop&w=900&q=80',
        mediaAlt: 'Close-up of signed official documentation being reviewed',
        severity: 'update',
      },
    ]);
  }

  if (postCount === 0) {
    await Post.insertMany([
      {
        authorUid: 'seed_reporter_1',
        authorName: 'Minh Anh (S3T Legal Monitor)',
        authorEmail: 'monitor@justice-archive.org',
        caption:
          'Official incident chronology compiled and verified with timestamped public filings. All supporting media is stored via signed direct object uploads for tamper-evident transparency. #JusticeForHimassTanVuu',
        category: 'document',
        location: 'Ho Chi Minh City',
        tags: ['JusticeForHimassTanVuu', 'VerifiedTimeline', 'EvidenceLog'],
        mediaUrl: 'https://images.unsplash.com/photo-1505664194779-8beaceb93744?auto=format&fit=crop&w=1200&q=80',
        mediaType: 'image',
        mediaAlt: 'Courthouse architecture symbolizing transparent legal review',
        likedBy: ['seed_reporter_2', 'seed_reporter_3'],
        likesCount: 2,
        verifiedEvidence: true,
        comments: [
          {
            authorUid: 'seed_reporter_2',
            authorName: 'Tan Vuu Support Group',
            body: 'Thank you for preserving clear timestamps and accessible descriptions.',
          },
        ],
      },
      {
        authorUid: 'seed_reporter_2',
        authorName: 'Bao Chinh (Community Reporter)',
        authorEmail: 'reporter@justice-archive.org',
        caption:
          'Community eyewitness summary from the evening briefing. Please attach descriptive alt-text when uploading photographic evidence so screen readers can review every record accurately.',
        category: 'eyewitness',
        location: 'UIT-VNUHCM, Thu Duc',
        tags: ['JusticeForHimassTanVuu', 'Eyewitness', 'Accessibility'],
        mediaUrl: 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=1200&q=80',
        mediaType: 'image',
        mediaAlt: 'Group of students standing together in solidarity outdoors',
        likedBy: ['seed_reporter_1'],
        likesCount: 1,
        verifiedEvidence: true,
      },
    ]);
  }
}
