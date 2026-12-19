CREATE TABLE "WatchlistEntry" (
    "id" TEXT NOT NULL,
    "movieId" TEXT NOT NULL,
    "proposedById" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "WatchlistEntry_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "WatchlistVote" (
    "id" TEXT NOT NULL,
    "entryId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "WatchlistVote_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "WatchlistEntry_movieId_key" ON "WatchlistEntry"("movieId");
CREATE UNIQUE INDEX "WatchlistVote_entryId_userId_key" ON "WatchlistVote"("entryId", "userId");

ALTER TABLE "WatchlistEntry"
ADD CONSTRAINT "WatchlistEntry_movieId_fkey"
FOREIGN KEY ("movieId") REFERENCES "Movie"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "WatchlistEntry"
ADD CONSTRAINT "WatchlistEntry_proposedById_fkey"
FOREIGN KEY ("proposedById") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "WatchlistVote"
ADD CONSTRAINT "WatchlistVote_entryId_fkey"
FOREIGN KEY ("entryId") REFERENCES "WatchlistEntry"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "WatchlistVote"
ADD CONSTRAINT "WatchlistVote_userId_fkey"
FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
