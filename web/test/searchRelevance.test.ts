import test from 'node:test';
import assert from 'node:assert/strict';
import {relevantMatches, serialDigits} from '../lib/searchRelevance';
import {withCatalogPreview} from '../lib/catalogPreview';
import {customerItems} from '../lib/order';
import {fixture} from './fixtures/checkout';
import type {Plate} from '@platelab/shared';

const tunnel = {sku:'PL-1630021',title:'Drive into a tunnel', keyword_score:0.4,semantic_score:0.41};
const bridge = {sku:'PL-0021356',title:'Bridge',keyword_score:0,semantic_score:0.24};
test('serial lookup only returns matching plates, including shorthand suffixes',()=>{
 for (const q of ['pl-1630021','PL 1630021','1630021','0021','021']) assert.deepEqual(relevantMatches([bridge,tunnel],q),[tunnel]);
 assert.deepEqual(relevantMatches([bridge,tunnel],'PL-0000000'),[]);
 assert.equal(serialDigits('Route 101'),undefined);
});
test('rank title matches first and avoid unrelated vector results',()=>{
 const near={...bridge,semantic_score:0.39};
 const literal={...bridge,keyword_score:0.02,semantic_score:0};
 assert.deepEqual(relevantMatches([near,bridge,tunnel,literal],'tunnel'),[tunnel,literal,near]);
 assert.deepEqual(relevantMatches([bridge],'snowy mountains'),[]);
 assert.deepEqual(relevantMatches([bridge],''),[bridge]);
});
test('internal amounts stay out of client catalog and order data',()=>{
 const raw={sku:tunnel.sku,pricing:{totalUsd:12345}} as Plate;
 assert.deepEqual(withCatalogPreview(raw),{sku:tunnel.sku});
 assert.equal(raw.pricing.totalUsd,12345);
 assert.ok(!('estimateUsd' in customerItems(fixture.items)[0]));
});

test('a populated shot category leads incidental references without unrelated results',()=>{
 const category={...bridge,sku:'PL-1234567',source_metadata:{shotType:'tunnel'}};
 const passing={...bridge,keyword_score:0.01};
 const neighbor={...bridge,semantic_score:0.40};
 assert.deepEqual(relevantMatches([passing,neighbor,tunnel,category],'Tunnel'),[category,tunnel,passing]);
});
