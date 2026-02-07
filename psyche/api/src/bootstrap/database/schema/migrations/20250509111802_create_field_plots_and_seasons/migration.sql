-- CreateTable
CREATE TABLE "farm"."seasons" (
    "id" UUID NOT NULL DEFAULT uuid_generate_v4(),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "end_at" TIMESTAMP(3) NOT NULL DEFAULT (now() + interval '1 year'),
    "deleted_at" TIMESTAMP(3),
    "name" TEXT NOT NULL,
    "farm_id" UUID NOT NULL,

    CONSTRAINT "seasons_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "farm"."field_plots" (
    "id" UUID NOT NULL DEFAULT uuid_generate_v4(),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deleted_at" TIMESTAMP(3),
    "crop_id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "variety" VARCHAR(256) NOT NULL,
    "notes" VARCHAR(1024),
    "polygon_id" UUID NOT NULL,

    CONSTRAINT "field_plots_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "farm"."season_field_plots" (
    "id" UUID NOT NULL DEFAULT uuid_generate_v4(),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deleted_at" TIMESTAMP(3),
    "season_id" UUID NOT NULL,
    "field_plot_id" UUID NOT NULL,

    CONSTRAINT "season_field_plots_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "farm"."polygons" (
    "id" UUID NOT NULL DEFAULT uuid_generate_v4(),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "polygons_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "farm"."polygon_coordinates" (
    "id" UUID NOT NULL DEFAULT uuid_generate_v4(),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deleted_at" TIMESTAMP(3),
    "x" DOUBLE PRECISION NOT NULL,
    "y" DOUBLE PRECISION NOT NULL,
    "order" INTEGER NOT NULL,
    "polygon_id" UUID NOT NULL,

    CONSTRAINT "polygon_coordinates_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "farm"."crops" (
    "id" UUID NOT NULL DEFAULT uuid_generate_v4(),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deleted_at" TIMESTAMP(3),
    "name" TEXT NOT NULL,

    CONSTRAINT "crops_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "seasons_farm_id_idx" ON "farm"."seasons"("farm_id");

-- CreateIndex
CREATE UNIQUE INDEX "field_plots_polygon_id_key" ON "farm"."field_plots"("polygon_id");

-- CreateIndex
CREATE INDEX "field_plots_crop_id_idx" ON "farm"."field_plots"("crop_id");

-- CreateIndex
CREATE INDEX "season_field_plots_season_id_idx" ON "farm"."season_field_plots"("season_id");

-- CreateIndex
CREATE INDEX "season_field_plots_field_plot_id_idx" ON "farm"."season_field_plots"("field_plot_id");

-- CreateIndex
CREATE UNIQUE INDEX "season_field_plots_season_id_field_plot_id_key" ON "farm"."season_field_plots"("season_id", "field_plot_id");

-- CreateIndex
CREATE INDEX "polygon_coordinates_polygon_id_order_idx" ON "farm"."polygon_coordinates"("polygon_id", "order");

-- CreateIndex
CREATE UNIQUE INDEX "polygon_coordinates_polygon_id_order_key" ON "farm"."polygon_coordinates"("polygon_id", "order");

-- AddForeignKey
ALTER TABLE "farm"."seasons" ADD CONSTRAINT "seasons_farm_id_fkey" FOREIGN KEY ("farm_id") REFERENCES "farm"."farms"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "farm"."field_plots" ADD CONSTRAINT "field_plots_crop_id_fkey" FOREIGN KEY ("crop_id") REFERENCES "farm"."crops"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "farm"."field_plots" ADD CONSTRAINT "field_plots_polygon_id_fkey" FOREIGN KEY ("polygon_id") REFERENCES "farm"."polygons"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "farm"."season_field_plots" ADD CONSTRAINT "season_field_plots_season_id_fkey" FOREIGN KEY ("season_id") REFERENCES "farm"."seasons"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "farm"."season_field_plots" ADD CONSTRAINT "season_field_plots_field_plot_id_fkey" FOREIGN KEY ("field_plot_id") REFERENCES "farm"."field_plots"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "farm"."polygon_coordinates" ADD CONSTRAINT "polygon_coordinates_polygon_id_fkey" FOREIGN KEY ("polygon_id") REFERENCES "farm"."polygons"("id") ON DELETE CASCADE ON UPDATE CASCADE;
