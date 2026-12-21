CREATE TABLE public.imoveis (
    tipo_identificador text NOT NULL,
    identificador text COLLATE "C" NOT NULL,
    origem text,
    versao_amostra text,
    data_referencia date,
    data_atualizacao date,
    obtido_em timestamptz,
    geometria geometry(MultiPolygon, 4326),

    CONSTRAINT imoveis_pkey PRIMARY KEY (tipo_identificador, identificador),
    CONSTRAINT imoveis_tipo_identificador_check
        CHECK (tipo_identificador IN ('car', 'sintetico')),
    CONSTRAINT imoveis_identificador_check
        CHECK (identificador <> '' AND identificador !~ '^[[:space:]]|[[:space:]]$')
);

CREATE INDEX imoveis_geometria_gist ON public.imoveis USING gist (geometria);
