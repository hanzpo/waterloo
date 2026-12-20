var<private> own_m: Material;
var<private> own_in: Corner;

fn mod1(a: f32, b: f32) -> f32 { return a - b * floor(a / b); }
fn mod2(a: vec2f, b: vec2f) -> vec2f { return a - b * floor(a / b); }
fn sampled(id: u32, uv: vec2f) -> vec4f { return read_texture(id, uv, dpdx(uv), dpdy(uv)); }

fn own_frame(in: Corner, front: bool) -> mat3x3f {
    let n = normalize(in.normal);
    let t = normalize(in.tangent.xyz - n * dot(in.tangent.xyz, n));
    let facing = select(-1.0, 1.0, front);
    return mat3x3f(t, cross(n, t) * in.tangent.w, n) * facing;
}

fn own_shine(in: Corner, normal: vec3f, s: Surface) -> vec3f {
    let v = normalize(view.eye - in.world);
    let f0 = mix(vec3f(0.04), s.color, s.metalness);
    let edge = pow(1.0 - saturate(dot(normal, v)), 5.0);
    return mirror(reflect(-v, normal), s.roughness) * (f0 + (1.0 - f0) * edge);
}

fn own_curl(in: Corner) -> vec3f { return normalize(in.normal); }

const PLAZA_ORIGIN = array<vec3f, 4>(vec3f(0.0), vec3f(441.77, 0.0, 159.18), vec3f(421.0, 3.554, 61.37), vec3f(398.74, 3.302, 71.28));
const PLAZA_TURN = array<vec2f, 4>(vec2f(1.0, 0.0), vec2f(-0.40832985, 0.912834), vec2f(0.99955, 0.0299955), vec2f(0.700284, 0.713864));
fn plaza_place(world: vec3f, which: u32) -> vec3f {
    let p = world - PLAZA_ORIGIN[which];
    let t = PLAZA_TURN[which];
    let turned = mat2x2f(t.x, t.y, -t.y, t.x) * p.xz;
    return vec3f(turned.x, p.y, turned.y);
}

fn own_alpha(material: Material, in: Corner, alpha: f32) -> f32 {
    if material.own != 101u { return alpha; }
    let at = in.world - view.eye;
    let ahead = dot(at, view.toward);
    let aside = length(at - view.toward * ahead);
    let threshold = fract(52.982 * fract(dot(in.clip.xy, vec2f(0.06711056, 0.00583715))));
    return select(alpha, 0.0, threshold < (1.0 - smoothstep(5.45, 7.4, ahead)) * (1.0 - smoothstep(1.0, 2.6, aside)));
}

fn flag_wave(extra: vec4f) -> vec4f {
    let s = extra.x / 255.0;
    let t = extra.y / 255.0;
    let phase = extra.z * 2.412 - 3.84 * light.own.x;
    let wave = phase + 7.1 * s + t * 0.7;
    let ripple = phase * 1.46 + 14.3 * s - t;
    return vec4f(s, phase, wave, ripple);
}

fn own_move(material: Material, world: vec3f, extra: vec4f, uv: vec2f) -> vec3f {
    var at = world;
    if material.own == 102u {
        let f = flag_wave(extra);
        let wind = 0.176 * sin(f.z) + 0.039 * sin(f.w);
        let push = f.x * (wind + 0.212 * sin(f.y * 0.31));
        at.z += 0.763 * push;
        at.x -= 0.633 * push + 0.123 * f.x * f.x * (1.0 + sin(f.y * 0.51));
        at.y += f.x * (0.089 * sin(f.z + 0.312) + 0.041 * cos(f.w) + 0.097 * cos(f.y * 0.5));
    } else if material.own == 34u {
        if uv.x > 1.25 {
            let fall = fract(uv.y + light.own.x / 0.292);
            at.y += 0.58 * (uv.y - fall) * (0.258 + 0.742 * (uv.y + fall));
        }
    } else if material.own == 103u {
        let drop = u32(extra.x) | (u32(extra.y) << 8u);
        let start = own_values[material.own_a + drop * 2u];
        let flight = own_values[material.own_a + drop * 2u + 1u];
        let phase = fract(flight.x + light.own.x / flight.y);
        at = start.xyz;
        at.y += 4.905 * flight.y * flight.y * phase * (1.0 - phase) - start.w * phase;
        at += vec3f(cos(flight.z), 0.0, sin(flight.z)) * flight.w * phase;
        let side = normalize(cross(view.toward, vec3f(0.0, 1.0, 0.0)));
        let size = 0.081 * select(1.0, 0.48, start.w > 0.0);
        at += (side * (uv.x - 0.5) + cross(side, view.toward) * (uv.y - 0.5)) * size;
    }
    return at;
}

fn own_flag(in: Corner, front: bool, s: ptr<function, Surface>) {
    let f = flag_wave(in.extra);
    let wind = 0.176 * sin(f.z) + 0.039 * sin(f.w);
    let dz = wind + f.x * (1.25 * cos(f.z) + 0.558 * cos(f.w));
    let n = normalize(vec3f(-0.633 - 0.291 * dz, 0.049 * cos(f.z), 0.763 - 0.246 * dz));
    (*s).normal = select(-n, n, front);
}

fn own_jet(in: Corner, s: ptr<function, Surface>) {
    (*s).alpha *= 1.0 - smoothstep(0.073, 0.49, length(in.uv - 0.5));
}

fn own_puff(in: Corner, s: ptr<function, Surface>) {
    let p = in.uv * 2.0 - 1.0;
    let r = length(p) + 0.13 * sin(p.x * 5.0 + 9.0) * cos(p.y * 6.0 - 5.0);
    (*s).alpha *= 1.0 - smoothstep(0.15, 1.0, r);
}

fn own_glazing(in: Corner, front: bool, s: ptr<function, Surface>) {
    var diffuse = vec4f((*s).color, (*s).alpha);
    var normal = (*s).normal;
    var emit = (*s).emissive;
    var glint = vec3f(0.0);
    var lit0 = vec3f(0.0);
    var lit1 = vec3f(1.0);
    var normalWorld_: vec3f = normal;
    var horizontal_: vec3f = normalize((vec3f(normalWorld_.z, 0., (-normalWorld_.x)) + vec3f(.0001)));
    var ray_: vec3f = (in.world - view.eye);
    var direction_: vec3f = (vec3f(dot(ray_, horizontal_), ray_.y, max(.001, (-dot(ray_, normalWorld_)))) / vec3f(5.67, 3.85, 5.4));
    var cell_: vec2f = vec2f((dot(in.world, horizontal_) / 5.67), (in.world.y / 3.85));
    var id_: vec2f = floor(cell_);
    var seed_: f32 = fract((sin(dot(id_, vec2f(18.12, 37.74))) * 238.71));
    var coord_: vec3f = vec3f(fract(cell_), 0.);
    var distances_: vec3f = (abs((step(vec3f(0.), direction_) - coord_)) / max(abs(direction_), vec3f(1.e-7)));
    var time_: f32 = min(min(distances_.x, distances_.y), distances_.z);
    var room_: vec3f = (coord_ + (direction_ * time_));
    var light_: vec3f = mix(vec3f(.46, .67, .81), vec3f(1., .7, .39), vec3f(smoothstep(.45, .62, seed_)));
    var interior_: vec3f = ((light_ * ((.023 + (.094 * seed_)))) * ((.56 + (.37 * room_.y))));
    var strip_: f32 = (1. - smoothstep(.065, .085, abs((fract((room_.z * 3.)) - .5))));
    var lamp_: f32 = (((strip_ * step(.995, room_.y)) * step(.21, room_.x)) * step(room_.x, .79));
    if (seed_ > .31) {
        interior_ += ((lamp_ * light_) * ((.4 + (.64 * seed_))));
    }
    var blind_: f32 = step((.99 - ((.47 * step(.64, seed_)) * seed_)), coord_.y);
    interior_ = mix(interior_, (vec3f(.117, .13, .126) * ((.83 + (.17 * sin((coord_.y * 194.)))))), vec3f(blind_));
    var fresnel_: f32 = pow(max(0., (1. - abs(dot(normalWorld_, normalize(ray_))))), 3.);
    var blend_: f32 = (1. - smoothstep(65., 165., length(ray_)));
    lit0 = mix(lit0, ((lit0 * (((.36 + (.18 * seed_)) + (.49 * fresnel_)))) + (interior_ * ((1. - fresnel_)))), vec3f(blend_));
    lit1 = mix(lit1, ((lit1 * (((.36 + (.18 * seed_)) + (.49 * fresnel_)))) + (interior_ * ((1. - fresnel_)))), vec3f(blend_));
    let gain = lit1 - lit0;
    (*s).gain = gain;
    (*s).emissive = emit * gain + lit0 + glint;
    (*s).color = diffuse.rgb;
    (*s).alpha = diffuse.a;
    (*s).normal = normal;
}
fn own_vision(in: Corner, front: bool, s: ptr<function, Surface>) {
    var diffuse = vec4f((*s).color, (*s).alpha);
    var normal = (*s).normal;
    var emit = (*s).emissive;
    var glint = vec3f(0.0);
    let to_eye = view.eye - in.world;
    var lit0 = vec3f(0.0);
    var lit1 = vec3f(1.0);
    var paneDot_: f32 = abs(dot(normalize(to_eye), normal));
    var grazing_: f32 = pow(clamp((1.0 - paneDot_), 0.0, 1.0), 4.0);
    diffuse.a = mix(select(own_m.color.a, bitcast<f32>(own_m.own_a), front), 0.88, grazing_);
    let gain = lit1 - lit0;
    (*s).gain = gain;
    (*s).emissive = emit * gain + lit0 + glint;
    (*s).color = diffuse.rgb;
    (*s).alpha = diffuse.a;
    (*s).normal = normal;
}
fn own_visionFrit(in: Corner, front: bool, s: ptr<function, Surface>) {
    var diffuse = vec4f((*s).color, (*s).alpha);
    var normal = (*s).normal;
    var emit = (*s).emissive;
    var glint = vec3f(0.0);
    let to_eye = view.eye - in.world;
    var lit0 = vec3f(0.0);
    var lit1 = vec3f(1.0);
    var paneDot_: f32 = abs(dot(normalize(to_eye), normal));
    var grazing_: f32 = pow(clamp((1.0 - paneDot_), 0.0, 1.0), 4.0);
    diffuse.a = mix(select(own_m.color.a, bitcast<f32>(own_m.own_a), front), 0.88, grazing_);
    if (in.uv.x > 0.5) {
        var openBase_: bool = (in.uv.x > 2.5);
        var p_: vec2f = (in.uv - vec2f(select(1.5, 3.5, openBase_), 0.5));
        var density_: f32 = select((select(0.45, 0.62, (p_.x < 0.0))), (select(0.79, (select(0.21, 0.0, openBase_)), (p_.y > 0.0))), (abs(p_.y) > abs(p_.x)));
        var dots_: vec2f = (p_ * vec2f(470.0, 169.0));
        var fade_: f32 = (1.0 - smoothstep(0.06, 0.37, max(fwidth(dots_.x), fwidth(dots_.y))));
        dots_.x += (0.5 * mod1(floor(dots_.y), 2.0));
        var dotInk_: f32 = (1.0 - smoothstep(0.19, 0.44, length((fract(dots_) - 0.5))));
        var ink_: f32 = (density_ * ((1.0 + ((fade_ * ((dotInk_ - 0.34))) * 0.62))));
        lit0 = mix(lit0, (vec3f(0.64, 0.66, 0.69) + own_shine(in, normal, *s)), vec3f((ink_ * (select(0.32, 0.82, front)))));
        lit1 = mix(lit1, (vec3f(0.64, 0.66, 0.69) + own_shine(in, normal, *s)), vec3f((ink_ * (select(0.32, 0.82, front)))));
        diffuse.a = mix(diffuse.a, 1.0, (ink_ * (select(0.28, 0.84, front))));
    }
    let gain = lit1 - lit0;
    (*s).gain = gain;
    (*s).emissive = emit * gain + lit0 + glint;
    (*s).color = diffuse.rgb;
    (*s).alpha = diffuse.a;
    (*s).normal = normal;
}
fn own_hallFloor(in: Corner, front: bool, s: ptr<function, Surface>) {
    var diffuse = vec4f((*s).color, (*s).alpha);
    var normal = (*s).normal;
    var emit = (*s).emissive;
    var glint = vec3f(0.0);
    let to_eye = view.eye - in.world;
    var lit0 = vec3f(0.0);
    var lit1 = vec3f(1.0);
    var surface2_: vec3f = (view.eye - (vec4f(to_eye, 0.)).xyz);
    var toEye2_: vec3f = (view.eye - surface2_);
    var dist2_: f32 = length(toEye2_);
    if ((dist2_ < 26.) && (toEye2_.y > .025)) {
        var hit2_: vec2f = (surface2_.xz - ((toEye2_.xz * 3.228) / toEye2_.y));
        var light2_: vec2f = vec2f(80.);
        if (((abs((surface2_.z - 145.14)) < 1.32) && (abs((hit2_.y - 145.14)) < 1.32)) && (surface2_.y < 6.)) {
            var i_: f32 = clamp(floor((((hit2_.x - 199.243)) / 3.43759)), 0., 33.);
            light2_ = (hit2_ - vec2f((199.243 + (((i_ + .5)) * 3.43759)), 145.14));
        } else {
            if ((((((surface2_.y < 0.) && (abs((surface2_.x - 268.01)) < 1.118)) && (abs((hit2_.x - 268.01)) < 1.118)) && (surface2_.z > 166.156)) && (hit2_.y > 166.156)) && (hit2_.y < 225.25)) {
                var i_: f32 = clamp(floor((((hit2_.y - 166.162)) / 3.47559)), 0., 16.);
                light2_ = (hit2_.yx - vec2f((166.162 + (((i_ + .5)) * 3.47559)), 268.01));
            }
        }
        var blur2_: vec2f = (vec2f(.211, .377) + (vec2f(.229, .056) * dist2_));
        var delta2_: vec2f = (abs(light2_) - vec2f(.267, .595));
        var sheen2_: vec2f = (1. - smoothstep((-blur2_), blur2_, delta2_));
        var energy2_: f32 = (((1. - smoothstep(15., 26., dist2_))) / ((1. + (.117 * dist2_))));
        lit0 += (((vec3f(.321, .311, .294) * sheen2_.x) * sheen2_.y) * energy2_);
        lit1 += (((vec3f(.321, .311, .294) * sheen2_.x) * sheen2_.y) * energy2_);
    }
    let gain = lit1 - lit0;
    (*s).gain = gain;
    (*s).emissive = emit * gain + lit0 + glint;
    (*s).color = diffuse.rgb;
    (*s).alpha = diffuse.a;
    (*s).normal = normal;
}
fn own_printedGlass(in: Corner, front: bool, s: ptr<function, Surface>) {
    var diffuse = vec4f((*s).color, (*s).alpha);
    var normal = (*s).normal;
    var emit = (*s).emissive;
    var glint = vec3f(0.0);
    let to_eye = view.eye - in.world;
    var efPos_: vec3f = (view.eye - (vec4f(to_eye, 0.)).xyz);
    var efNormal_: vec3f = (vec4f(normalize(own_in.normal), 0.)).xyz;
    var efP_: vec2f = vec2f(dot(efPos_.xz, vec2f(efNormal_.z, (-efNormal_.x))), efPos_.y);
    var efUv_: vec2f = (efP_ * 77.);
    var efFade_: f32 = (1. - smoothstep(.06, .37, max(fwidth(efUv_.x), fwidth(efUv_.y))));
    efUv_.x += (.5 * mod1(floor(efUv_.y), 2.));
    var dotCoverage_: f32 = (1. - smoothstep(.19, .44, length((fract(efUv_) - .5))));
    let t0 = diffuse.rgb * (1. + ((efFade_ * ((dotCoverage_ - .34))) * .62));
    diffuse.r = t0.x; diffuse.g = t0.y; diffuse.b = t0.z;
    var lit0 = vec3f(0.0);
    var lit1 = vec3f(1.0);
    var efFresnel_: f32 = (1. - abs(dot(normalize(to_eye), normal)));
    var efWash_: f32 = pow(efFresnel_, 3.);
    lit0 = mix(lit0, (vec3f(.441, .493, .541) + own_shine(in, normal, *s)), vec3f((.063 + (.467 * efWash_))));
    lit1 = mix(lit1, (vec3f(.441, .493, .541) + own_shine(in, normal, *s)), vec3f((.063 + (.467 * efWash_))));
    let gain = lit1 - lit0;
    (*s).gain = gain;
    (*s).emissive = emit * gain + lit0 + glint;
    (*s).color = diffuse.rgb;
    (*s).alpha = diffuse.a;
    (*s).normal = normal;
}
fn own_redPavers(in: Corner, front: bool, s: ptr<function, Surface>) {
    var diffuse = vec4f((*s).color / max(in.tint.rgb, vec3f(1e-4)), (*s).alpha);
    var normal = (*s).normal;
    var emit = (*s).emissive;
    var glint = vec3f(0.0);
    let frame = own_frame(in, front);
    var cell_: vec2f = (((own_in.uv - vec2f(88.47, (-49.52)))) / .2);
    var block_: vec2f = floor(cell_);
    var span_: vec2f = mix(vec2f(1., 2.), vec2f(2., 1.), vec2f(mod1((block_.x + block_.y), 2.)));
    var centre_: vec2f = (fract((cell_ * span_)) - .5);
    var seam_: vec2f = (((.5 - abs(centre_))) / span_);
    var edge_: f32 = min(seam_.x, seam_.y);
    var filterSize_: f32 = min(.26, (.53 * max(fwidth(cell_.x), fwidth(cell_.y))));
    var wear_: f32 = (1. - smoothstep((.007 - filterSize_), (.014 + filterSize_), edge_));
    var offset_: vec2f = (block_ + (floor((fract(cell_) * span_)) * .5));
    var seed_: vec3f = fract((offset_.xyx * vec3f(.1031, .1013, .0973)));
    seed_ += dot(seed_, (seed_.yzx + 33.33));
    var shade_: f32 = fract((((seed_.x + seed_.y)) * seed_.z));
    var grit_: vec3f = diffuse.rgb;
    var clay_: vec3f = (grit_ * mix(vec3f(.83, .76, .77), vec3f(1.17, 1.25, 1.24), vec3f(shade_)));
    var sand_: vec3f = mix(vec3f(.213, .173, .145), vec3f(.54, .477, .393), vec3f(shade_));
    let t0 = mix(clay_, sand_, vec3f((wear_ * ((1. - smoothstep(.012, .18, filterSize_))))));
    diffuse.r = t0.x; diffuse.g = t0.y; diffuse.b = t0.z;
    diffuse = vec4f(diffuse.rgb * in.tint.rgb, diffuse.a);
    var bevel_: vec2f = (sign(centre_) * ((1. - smoothstep(vec2f(.008), vec2f(.032), seam_))));
    normal = normalize((normal + (frame * vec3f(((bevel_ * .33) * ((1. - smoothstep(.018, .087, filterSize_)))), 0.))));
    (*s).emissive = emit + glint;
    (*s).color = diffuse.rgb;
    (*s).alpha = diffuse.a;
    (*s).normal = normal;
}
fn own_basin(in: Corner, front: bool, s: ptr<function, Surface>) {
    var diffuse = vec4f((*s).color, (*s).alpha);
    var normal = (*s).normal;
    var emit = (*s).emissive;
    var glint = vec3f(0.0);
    let frame = own_frame(in, front);
    var mill_: vec2f = own_in.uv;
    var delta_: vec2f = (mill_ - vec2f(-0.248, 0.684));
    var edge_: vec2f = (vec2f(1.728, 1.628) - abs(mill_));
    var radius_: f32 = length(delta_);
    var direction_: vec2f = (delta_ / max(.001, radius_));
    var wind_: vec2f = (vec2f(.017, .024) * light.own.x);
    var chop_: vec2f = (sampled(own_m.normal_texture, ((mill_ * .61) - wind_)).xy - .5);
    var swell_: vec2f = (sampled(own_m.normal_texture, ((mill_.yx * .297) + (wind_ * .57))).yx - .5);
    var phase_: f32 = ((((43. * radius_) + (1.56 * chop_.x)) + (1.34 * swell_.y)) - (16.64 * light.own.x));
    var crest_: f32 = (sin(phase_) + (.427 * sin(((phase_ * 1.58) + .4))));
    var halo_: f32 = exp2(((-2.98) * radius_));
    var ebullition_: f32 = (1. - smoothstep(.013, .144, (radius_ + (.032 * swell_.x))));
    var sparkle_: f32 = (smoothstep(.96, 1.25, (crest_ + chop_.y)) * halo_);
    var glint_: f32 = ((ebullition_ * ((.39 + (.39 * sin(((61. * phase_) + (17. * swell_.y))))))) + (.181 * sparkle_));
    var ripple_: vec2f = (((.26 * chop_) + (.17 * swell_)) + (((.178 * crest_) * halo_) * direction_));
    var occlusion_: f32 = (.52 + (.48 * smoothstep(0., .143, min(edge_.x, edge_.y))));
    occlusion_ *= (.62 + (.38 * smoothstep(.52, 1., length(mill_))));
    let t0 = diffuse.rgb * (occlusion_ * ((((.877 + (.362 * swell_.y)) + (.284 * chop_.x)) + ((crest_ * .089) * halo_))));
    diffuse.r = t0.x; diffuse.g = t0.y; diffuse.b = t0.z;
    let t1 = diffuse.rgb + (vec3f(.291, .31, .271) * glint_);
    diffuse.r = t1.x; diffuse.g = t1.y; diffuse.b = t1.z;
    emit += (vec3f(.27, .34, .32) * glint_);
    normal = normalize((frame * vec3f((ripple_ + (glint_ * chop_)), 1.)));
    (*s).emissive = emit + glint;
    (*s).color = diffuse.rgb;
    (*s).alpha = diffuse.a;
    (*s).normal = normal;
}
fn own_quarry(in: Corner, front: bool, s: ptr<function, Surface>) {
    var diffuse = vec4f((*s).color / max(in.tint.rgb, vec3f(1e-4)), (*s).alpha);
    var normal = (*s).normal;
    var emit = (*s).emissive;
    var glint = vec3f(0.0);
    var tile_: vec2f = (own_in.uv * vec2f(8., 4.));
    var width_: vec2f = max(fwidth(tile_), vec2f(.0001));
    tile_.y += (.5 * mod1(floor(tile_.x), 2.));
    var edge_: vec2f = (.5 - abs((fract(tile_) - .5)));
    var grout_: vec2f = (1. - smoothstep((vec2f(.013, .006) - (.55 * width_)), (vec2f(.013, .006) + (.55 * width_)), edge_));
    var bond_: f32 = max(grout_.x, grout_.y);
    var fade_: f32 = (1. - smoothstep(.075, .6, max(width_.x, width_.y)));
    var square_: f32 = fract(dot(floor(tile_), vec2f(.467, .119)));
    let t0 = diffuse.rgb * (1. + ((.142 * ((square_ - .5))) * fade_));
    diffuse.r = t0.x; diffuse.g = t0.y; diffuse.b = t0.z;
    let t1 = mix(diffuse.rgb, vec3f(.278, .191, .132), vec3f(((fade_ * bond_) * .74)));
    diffuse.r = t1.x; diffuse.g = t1.y; diffuse.b = t1.z;
    diffuse = vec4f(diffuse.rgb * in.tint.rgb, diffuse.a);
    (*s).emissive = emit + glint;
    (*s).color = diffuse.rgb;
    (*s).alpha = diffuse.a;
    (*s).normal = normal;
}
fn own_fascia(in: Corner, front: bool, s: ptr<function, Surface>) {
    var diffuse = vec4f((*s).color / max(in.tint.rgb, vec3f(1e-4)), (*s).alpha);
    var normal = (*s).normal;
    var emit = (*s).emissive;
    var glint = vec3f(0.0);
    let t0 = mix(diffuse.rgb, vec3f(.799, .802, .76), vec3f(.66));
    diffuse.r = t0.x; diffuse.g = t0.y; diffuse.b = t0.z;
    diffuse = vec4f(diffuse.rgb * in.tint.rgb, diffuse.a);
    (*s).emissive = emit + glint;
    (*s).color = diffuse.rgb;
    (*s).alpha = diffuse.a;
    (*s).normal = normal;
}
fn own_serviceAsphalt(in: Corner, front: bool, s: ptr<function, Surface>) {
    var diffuse = vec4f((*s).color / max(in.tint.rgb, vec3f(1e-4)), (*s).alpha);
    var normal = (*s).normal;
    var emit = (*s).emissive;
    var glint = vec3f(0.0);
    let to_eye = view.eye - in.world;
    var p_: vec3f = (view.eye - (vec4f(to_eye, 0.)).xyz);
    var lane_: f32 = (((p_.x - 202.294) - (.017 * min(0., (p_.z - 22.)))) + (.031 * max(0., (p_.z - 22.))));
    var wheel_: f32 = abs((abs(lane_) - .861));
    var track_: f32 = (1. - smoothstep(.031, .218, wheel_));
    var dust_: f32 = (smoothstep(12., 26., p_.z) * ((1. - smoothstep(55., 67., p_.z))));
    var worn_: vec3f = (vec3f(.051, .049, .048) + (diffuse.rgb * vec3f(1.367, 1.344, 1.281)));
    var fade_: f32 = (smoothstep((-17.82), (-8.11), p_.z) * ((1. - smoothstep(65., 77., p_.z))));
    let t0 = mix(diffuse.rgb, (worn_ * ((1. - ((track_ * dust_) * .226)))), vec3f(fade_));
    diffuse.r = t0.x; diffuse.g = t0.y; diffuse.b = t0.z;
    diffuse = vec4f(diffuse.rgb * in.tint.rgb, diffuse.a);
    (*s).emissive = emit + glint;
    (*s).color = diffuse.rgb;
    (*s).alpha = diffuse.a;
    (*s).normal = normal;
}
fn s11_lawnHash(p_in: vec2f) -> f32 {
    var p_ = p_in;
    return fract((sin(dot(p_, vec2f(127.1, 311.7))) * 43758.5453));
}
fn s11_lawnNoise(p_in: vec2f) -> f32 {
    var p_ = p_in;
    var i_: vec2f = floor(p_);
    var f_: vec2f = fract(p_);
    f_ = ((f_ * f_) * ((3. - (2. * f_))));
    return mix(mix(s11_lawnHash(i_), s11_lawnHash((i_ + vec2f(1.0, 0.0))), f_.x), mix(s11_lawnHash((i_ + vec2f(0.0, 1.0))), s11_lawnHash((i_ + vec2f(1.0, 1.0))), f_.x), f_.y);
}
fn own_grass(in: Corner, front: bool, s: ptr<function, Surface>) {
    var diffuse = vec4f((*s).color / max(in.tint.rgb, vec3f(1e-4)), (*s).alpha);
    var normal = (*s).normal;
    var emit = (*s).emissive;
    var glint = vec3f(0.0);
    var lawnPatch_: f32 = ((s11_lawnNoise((own_in.world.xz * .045)) * .6) + (s11_lawnNoise((own_in.world.xz * .21)) * .4));
    let t0 = diffuse.rgb * mix(vec3f(.74, .86, .66), vec3f(1.16, 1.1, .8), vec3f(lawnPatch_));
    diffuse.r = t0.x; diffuse.g = t0.y; diffuse.b = t0.z;
    diffuse = vec4f(diffuse.rgb * in.tint.rgb, diffuse.a);
    (*s).emissive = emit + glint;
    (*s).color = diffuse.rgb;
    (*s).alpha = diffuse.a;
    (*s).normal = normal;
    (*s).shine = 0.4;
}
fn s12_lawnHash(p_in: vec2f) -> f32 {
    var p_ = p_in;
    return fract((sin(dot(p_, vec2f(127.1, 311.7))) * 43758.5453));
}
fn s12_lawnNoise(p_in: vec2f) -> f32 {
    var p_ = p_in;
    var i_: vec2f = floor(p_);
    var f_: vec2f = fract(p_);
    f_ = ((f_ * f_) * ((3. - (2. * f_))));
    return mix(mix(s12_lawnHash(i_), s12_lawnHash((i_ + vec2f(1.0, 0.0))), f_.x), mix(s12_lawnHash((i_ + vec2f(0.0, 1.0))), s12_lawnHash((i_ + vec2f(1.0, 1.0))), f_.x), f_.y);
}
fn own_verge(in: Corner, front: bool, s: ptr<function, Surface>) {
    var diffuse = vec4f((*s).color / max(in.tint.rgb, vec3f(1e-4)), (*s).alpha);
    var normal = (*s).normal;
    var emit = (*s).emissive;
    var glint = vec3f(0.0);
    var path_: f32 = abs((((own_in.world.xz.x - 196.734) - (.046 * own_in.world.xz.y)) + (.168 * sin((own_in.world.xz.y * .34)))));
    var grit_: f32 = ((s12_lawnNoise((own_in.world.xz * 8.)) * .179) + (s12_lawnNoise((own_in.world.xz * 1.43)) * .17));
    var wear_: f32 = (1. - smoothstep(.042, .304, ((path_ + grit_) - .177)));
    let t0 = mix(diffuse.rgb, ((diffuse.rgb * vec3f(2.76, 1.14, 1.35)) + vec3f(.053, .024, .011)), vec3f(wear_));
    diffuse.r = t0.x; diffuse.g = t0.y; diffuse.b = t0.z;
    var lawnPatch_: f32 = ((s12_lawnNoise((own_in.world.xz * .045)) * .6) + (s12_lawnNoise((own_in.world.xz * .21)) * .4));
    let t1 = diffuse.rgb * mix(vec3f(.74, .86, .66), vec3f(1.16, 1.1, .8), vec3f(lawnPatch_));
    diffuse.r = t1.x; diffuse.g = t1.y; diffuse.b = t1.z;
    diffuse = vec4f(diffuse.rgb * in.tint.rgb, diffuse.a);
    (*s).emissive = emit + glint;
    (*s).color = diffuse.rgb;
    (*s).alpha = diffuse.a;
    (*s).normal = normal;
    (*s).shine = 0.4;
}
fn own_splitface(in: Corner, front: bool, s: ptr<function, Surface>) {
    var diffuse = vec4f((*s).color / max(in.tint.rgb, vec3f(1e-4)), (*s).alpha);
    var normal = (*s).normal;
    var emit = (*s).emissive;
    var glint = vec3f(0.0);
    var unit_: vec2f = (own_in.uv * vec2f(3.773, 7.546));
    unit_.x += (.5 * mod1(floor(unit_.y), 2.));
    var edge_: vec2f = abs((fract((unit_ + .5)) - .5));
    var groove_: f32 = min(edge_.x, (edge_.y * .5));
    var vari_: f32 = fract((52.982 * fract(dot(floor(unit_), vec2f(.0671, .00583)))));
    var seam_: f32 = smoothstep(.003, (.018 + min(.02, fwidth(groove_))), groove_);
    let t0 = diffuse.rgb * ((vec3f(.99, 1.02, 1.04) * ((.81 + (.4 * vari_)))) * ((.54 + (.46 * seam_))));
    diffuse.r = t0.x; diffuse.g = t0.y; diffuse.b = t0.z;
    diffuse = vec4f(diffuse.rgb * in.tint.rgb, diffuse.a);
    (*s).emissive = emit + glint;
    (*s).color = diffuse.rgb;
    (*s).alpha = diffuse.a;
    (*s).normal = normal;
}
fn own_eastColumn(in: Corner, front: bool, s: ptr<function, Surface>) {
    var diffuse = vec4f((*s).color / max(in.tint.rgb, vec3f(1e-4)), (*s).alpha);
    var normal = (*s).normal;
    var emit = (*s).emissive;
    var glint = vec3f(0.0);
    let t0 = mix(diffuse.rgb, vec3f(.509, .486, .431), vec3f(.747));
    diffuse.r = t0.x; diffuse.g = t0.y; diffuse.b = t0.z;
    diffuse = vec4f(diffuse.rgb * in.tint.rgb, diffuse.a);
    (*s).emissive = emit + glint;
    (*s).color = diffuse.rgb;
    (*s).alpha = diffuse.a;
    (*s).normal = normal;
}
fn own_honedColumn(in: Corner, front: bool, s: ptr<function, Surface>) {
    var diffuse = vec4f((*s).color / max(in.tint.rgb, vec3f(1e-4)), (*s).alpha);
    var normal = (*s).normal;
    var emit = (*s).emissive;
    var glint = vec3f(0.0);
    let t0 = mix(diffuse.rgb, vec3f(.426, .405, .369), vec3f(.481));
    diffuse.r = t0.x; diffuse.g = t0.y; diffuse.b = t0.z;
    diffuse = vec4f(diffuse.rgb * in.tint.rgb, diffuse.a);
    (*s).emissive = emit + glint;
    (*s).color = diffuse.rgb;
    (*s).alpha = diffuse.a;
    (*s).normal = normal;
}
fn own_computerColumn(in: Corner, front: bool, s: ptr<function, Surface>) {
    var diffuse = vec4f((*s).color / max(in.tint.rgb, vec3f(1e-4)), (*s).alpha);
    var normal = (*s).normal;
    var emit = (*s).emissive;
    var glint = vec3f(0.0);
    let t0 = mix(diffuse.rgb, vec3f(.713, .687, .629), vec3f(.672));
    diffuse.r = t0.x; diffuse.g = t0.y; diffuse.b = t0.z;
    diffuse = vec4f(diffuse.rgb * in.tint.rgb, diffuse.a);
    (*s).emissive = emit + glint;
    (*s).color = diffuse.rgb;
    (*s).alpha = diffuse.a;
    (*s).normal = normal;
}
fn own_goldenBrick(in: Corner, front: bool, s: ptr<function, Surface>) {
    var diffuse = vec4f((*s).color / max(in.tint.rgb, vec3f(1e-4)), (*s).alpha);
    var normal = (*s).normal;
    var emit = (*s).emissive;
    var glint = vec3f(0.0);
    let t0 = mix(vec3f(.498, .268, .123), diffuse.rgb, vec3f(.312));
    diffuse.r = t0.x; diffuse.g = t0.y; diffuse.b = t0.z;
    diffuse = vec4f(diffuse.rgb * in.tint.rgb, diffuse.a);
    (*s).emissive = emit + glint;
    (*s).color = diffuse.rgb;
    (*s).alpha = diffuse.a;
    (*s).normal = normal;
}
fn own_serviceBrick(in: Corner, front: bool, s: ptr<function, Surface>) {
    var diffuse = vec4f((*s).color / max(in.tint.rgb, vec3f(1e-4)), (*s).alpha);
    var normal = (*s).normal;
    var emit = (*s).emissive;
    var glint = vec3f(0.0);
    var value_: f32 = dot(diffuse.rgb, vec3f(.426, .404, .17));
    let t0 = (vec3f(.271, .194, .132) + (.764 * mix(vec3f(value_), diffuse.rgb, vec3f(.599))));
    diffuse.r = t0.x; diffuse.g = t0.y; diffuse.b = t0.z;
    diffuse = vec4f(diffuse.rgb * in.tint.rgb, diffuse.a);
    (*s).emissive = emit + glint;
    (*s).color = diffuse.rgb;
    (*s).alpha = diffuse.a;
    (*s).normal = normal;
}
fn own_ivoryBrick(in: Corner, front: bool, s: ptr<function, Surface>) {
    var diffuse = vec4f((*s).color / max(in.tint.rgb, vec3f(1e-4)), (*s).alpha);
    var normal = (*s).normal;
    var emit = (*s).emissive;
    var glint = vec3f(0.0);
    var brick_: vec3f = diffuse.rgb;
    var shade_: f32 = dot(brick_, vec3f(.506, .338, .156));
    let t0 = (vec3f(.338, .312, .304) + (.761 * mix(vec3f(shade_), brick_, vec3f(.139))));
    diffuse.r = t0.x; diffuse.g = t0.y; diffuse.b = t0.z;
    diffuse = vec4f(diffuse.rgb * in.tint.rgb, diffuse.a);
    (*s).emissive = emit + glint;
    (*s).color = diffuse.rgb;
    (*s).alpha = diffuse.a;
    (*s).normal = normal;
}
fn own_palePrecast(in: Corner, front: bool, s: ptr<function, Surface>) {
    var diffuse = vec4f((*s).color / max(in.tint.rgb, vec3f(1e-4)), (*s).alpha);
    var normal = (*s).normal;
    var emit = (*s).emissive;
    var glint = vec3f(0.0);
    let t0 = (vec3f(.525, .511, .483) + (.347 * diffuse.rgb));
    diffuse.r = t0.x; diffuse.g = t0.y; diffuse.b = t0.z;
    diffuse = vec4f(diffuse.rgb * in.tint.rgb, diffuse.a);
    (*s).emissive = emit + glint;
    (*s).color = diffuse.rgb;
    (*s).alpha = diffuse.a;
    (*s).normal = normal;
}
fn own_workshopBrick(in: Corner, front: bool, s: ptr<function, Surface>) {
    var diffuse = vec4f((*s).color / max(in.tint.rgb, vec3f(1e-4)), (*s).alpha);
    var normal = (*s).normal;
    var emit = (*s).emissive;
    var glint = vec3f(0.0);
    var buff_: vec3f = diffuse.rgb;
    var charcoal_: f32 = dot(buff_, vec3f(.36, .479, .161));
    let t0 = ((mix(buff_, vec3f(charcoal_), vec3f(.354)) * .63) + vec3f(.218, .155, .098));
    diffuse.r = t0.x; diffuse.g = t0.y; diffuse.b = t0.z;
    diffuse = vec4f(diffuse.rgb * in.tint.rgb, diffuse.a);
    (*s).emissive = emit + glint;
    (*s).color = diffuse.rgb;
    (*s).alpha = diffuse.a;
    (*s).normal = normal;
}
fn own_computerBrick(in: Corner, front: bool, s: ptr<function, Surface>) {
    var diffuse = vec4f((*s).color / max(in.tint.rgb, vec3f(1e-4)), (*s).alpha);
    var normal = (*s).normal;
    var emit = (*s).emissive;
    var glint = vec3f(0.0);
    var sandstone_: f32 = dot(diffuse.rgb, vec3f(.443, .413, .144));
    let t0 = ((.392 * mix(diffuse.rgb, vec3f(sandstone_), vec3f(.49))) + vec3f(.236, .144, .075));
    diffuse.r = t0.x; diffuse.g = t0.y; diffuse.b = t0.z;
    diffuse = vec4f(diffuse.rgb * in.tint.rgb, diffuse.a);
    (*s).emissive = emit + glint;
    (*s).color = diffuse.rgb;
    (*s).alpha = diffuse.a;
    (*s).normal = normal;
}
fn own_tunnelTile(in: Corner, front: bool, s: ptr<function, Surface>) {
    var diffuse = vec4f((*s).color, (*s).alpha);
    var normal = (*s).normal;
    var emit = (*s).emissive;
    var glint = vec3f(0.0);
    let to_eye = view.eye - in.world;
    var linkPoint_: vec3f = (view.eye - (vec4f(to_eye, 0.)).xyz);
    var unit_: vec2f = vec2f((linkPoint_.x / .4064), (((linkPoint_.y + 6.492)) / .2032));
    unit_.x += (.5 * mod1(floor(unit_.y), 2.));
    var grad_: vec2f = max(fwidth(unit_), vec2f(.00001));
    var mortar_: vec2f = (1. - smoothstep((vec2f(.003, .009) - (grad_ * .5)), (vec2f(.011, .024) + (grad_ * .5)), abs((fract((unit_ + .5)) - .5))));
    mortar_ *= min(vec2f(1.), (vec2f(.022, .043) / grad_));
    var shade_: f32 = max((mortar_.x * .26), (mortar_.y * .44));
    let t0 = diffuse.rgb * (1. - shade_);
    diffuse.r = t0.x; diffuse.g = t0.y; diffuse.b = t0.z;
    let t1 = diffuse.rgb + ((.014 * mortar_.y) * step(.5, fract(unit_.y)));
    diffuse.r = t1.x; diffuse.g = t1.y; diffuse.b = t1.z;
    (*s).emissive = emit + glint;
    (*s).color = diffuse.rgb;
    (*s).alpha = diffuse.a;
    (*s).normal = normal;
}
fn own_paintedBlock(in: Corner, front: bool, s: ptr<function, Surface>) {
    var diffuse = vec4f((*s).color, (*s).alpha);
    var normal = (*s).normal;
    var emit = (*s).emissive;
    var glint = vec3f(0.0);
    let to_eye = view.eye - in.world;
    var p_: vec3f = (view.eye - (vec4f(to_eye, 0.)).xyz);
    var cell_: vec2f = vec2f((((p_.x + p_.z)) / .4064), (((p_.y - .054)) / .2032));
    var grad_: vec2f = max(fwidth(cell_), vec2f(.00001));
    var joint_: vec2f = (1. - smoothstep((vec2f(.003, .006) - (grad_ * .5)), (vec2f(.011, .022) + (grad_ * .5)), abs((fract((cell_ + .5)) - .5))));
    joint_ *= min(vec2f(1.), (vec2f(.018, .036) / grad_));
    let t0 = diffuse.rgb * (1. - (.288 * max(joint_.x, joint_.y)));
    diffuse.r = t0.x; diffuse.g = t0.y; diffuse.b = t0.z;
    let t1 = diffuse.rgb + ((.037 * joint_.y) * step(.5, fract(cell_.y)));
    diffuse.r = t1.x; diffuse.g = t1.y; diffuse.b = t1.z;
    (*s).emissive = emit + glint;
    (*s).color = diffuse.rgb;
    (*s).alpha = diffuse.a;
    (*s).normal = normal;
}
fn own_hollowCore(in: Corner, front: bool, s: ptr<function, Surface>) {
    var diffuse = vec4f((*s).color, (*s).alpha);
    var normal = (*s).normal;
    var emit = (*s).emissive;
    var glint = vec3f(0.0);
    let to_eye = view.eye - in.world;
    var dcPoint_: vec3f = (view.eye - (vec4f(to_eye, 0.)).xyz);
    var dcNormal_: vec3f = (vec4f(normalize(own_in.normal), 0.)).xyz;
    var horizontal_: f32 = select(dcPoint_.z, dcPoint_.x, (abs(dcNormal_.z) > .5));
    var y_: f32 = (dcPoint_.y - (select(select(12.368, 8.208, (dcPoint_.y < 10.)), 4.048, (dcPoint_.y < 6.))));
    var local_: vec2f = vec2f((fract((horizontal_ / .349)) - .5), (y_ / .349));
    var r_: f32 = length(local_);
    var aa_: f32 = min(.19, max(fwidth(r_), .004));
    var inside_: f32 = (((1. - smoothstep((.341 - aa_), (.341 + aa_), r_))) * ((1. - abs(dcNormal_.y))));
    var lining_: f32 = (.124 + (smoothstep(.128, .35, r_) * ((.306 + (.319 * local_.y)))));
    let t0 = diffuse.rgb * mix(1., lining_, inside_);
    diffuse.r = t0.x; diffuse.g = t0.y; diffuse.b = t0.z;
    (*s).emissive = emit + glint;
    (*s).color = diffuse.rgb;
    (*s).alpha = diffuse.a;
    (*s).normal = normal;
}
fn own_corrugated(in: Corner, front: bool, s: ptr<function, Surface>) {
    var diffuse = vec4f((*s).color, (*s).alpha);
    var normal = (*s).normal;
    var emit = (*s).emissive;
    var glint = vec3f(0.0);
    var wave_: f32 = (in.world.y * 10.9);
    var ridge_: f32 = sin((wave_ * 6.2831853));
    var fade_: f32 = (1.0 - smoothstep(.14, .49, fwidth(wave_)));
    let t0 = diffuse.rgb * (.954 + ((.384 * ridge_) * fade_));
    diffuse.r = t0.x; diffuse.g = t0.y; diffuse.b = t0.z;
    (*s).emissive = emit + glint;
    (*s).color = diffuse.rgb;
    (*s).alpha = diffuse.a;
    (*s).normal = normal;
}
fn own_officeBlinds(in: Corner, front: bool, s: ptr<function, Surface>) {
    var diffuse = vec4f((*s).color, (*s).alpha);
    var normal = (*s).normal;
    var emit = (*s).emissive;
    var glint = vec3f(0.0);
    let to_eye = view.eye - in.world;
    var point_: vec3f = (view.eye - (vec4f(to_eye, 0.)).xyz);
    var blindX_: f32 = (point_.x - (.082 * normalize((view.eye - point_)).x));
    var ribs_: f32 = (blindX_ / .099);
    var coverage_: f32 = (1. - smoothstep(.17, .67, fwidth(ribs_)));
    var panel_: f32 = select(step(point_.y, 12.298), step(point_.y, 8.043), (point_.y < 10.));
    var cut_: f32 = select(.38, .885, (((blindX_ < 139.711) || (blindX_ > 141.216))));
    var edge_: f32 = smoothstep((cut_ - .07), cut_, fract(ribs_));
    var fold_: f32 = mix((.435 * cut_), (((1. - edge_)) * ((.24 + (.469 * fract(ribs_))))), coverage_);
    let t0 = mix(vec3f(.056, .101, .147), vec3f(.627, .686, .721), vec3f((panel_ * fold_)));
    diffuse.r = t0.x; diffuse.g = t0.y; diffuse.b = t0.z;
    (*s).emissive = emit + glint;
    (*s).color = diffuse.rgb;
    (*s).alpha = diffuse.a;
    (*s).normal = normal;
}
fn own_studdedRubber(in: Corner, front: bool, s: ptr<function, Surface>) {
    var diffuse = vec4f((*s).color, (*s).alpha);
    var normal = (*s).normal;
    var emit = (*s).emissive;
    var glint = vec3f(0.0);
    let to_eye = view.eye - in.world;
    var center3_: vec3f = (view.eye - (vec4f(to_eye, 0.)).xyz);
    var reset3_: vec2f = (vec2f(center3_.x, center3_.z) / 0.042);
    var coord3_: vec2f = (fract(reset3_) - .5);
    var aa3_: f32 = min(.48, max(fwidth(reset3_.x), fwidth(reset3_.y)));
    var raised3_: f32 = (1. - smoothstep((.305 - (.47 * aa3_)), (.305 + (.47 * aa3_)), length(coord3_)));
    let t0 = diffuse.rgb * (1. + ((((.24 * raised3_) - ((.39 * raised3_) * coord3_.y))) * ((1. - smoothstep(.12, .4, aa3_)))));
    diffuse.r = t0.x; diffuse.g = t0.y; diffuse.b = t0.z;
    (*s).emissive = emit + glint;
    (*s).color = diffuse.rgb;
    (*s).alpha = diffuse.a;
    (*s).normal = normal;
}
fn own_staggeredSlate(in: Corner, front: bool, s: ptr<function, Surface>) {
    var diffuse = vec4f((*s).color, (*s).alpha);
    var normal = (*s).normal;
    var emit = (*s).emissive;
    var glint = vec3f(0.0);
    var v_: f32 = (in.world.y / .303);
    var u_: f32 = ((((in.world.x + in.world.z)) / 1.224) + (mod1(floor(v_), 2.) * .5));
    var f_: vec2f = vec2f(u_, v_);
    var fw_: vec2f = abs(fwidth(f_));
    var grout_: vec2f = (1. - smoothstep((vec2f(.002, .008) - (fw_ * .5)), (vec2f(.005, .013) + (fw_ * .5)), abs((fract((f_ + .5)) - .5))));
    var grain_: f32 = fract((sin(dot(floor(f_), vec2f(67.17, 43.78))) * 1748.306));
    let t0 = diffuse.rgb * ((.714 + (.514 * grain_)) + (.415 * step(.876, grain_)));
    diffuse.r = t0.x; diffuse.g = t0.y; diffuse.b = t0.z;
    let t1 = mix(diffuse.rgb, vec3f(.158), vec3f((.71 * max(grout_.x, grout_.y))));
    diffuse.r = t1.x; diffuse.g = t1.y; diffuse.b = t1.z;
    (*s).emissive = emit + glint;
    (*s).color = diffuse.rgb;
    (*s).alpha = diffuse.a;
    (*s).normal = normal;
}
fn own_cascade(in: Corner, front: bool, s: ptr<function, Surface>) {
    var diffuse = vec4f((*s).color, (*s).alpha);
    var normal = (*s).normal;
    var emit = (*s).emissive;
    var glint = vec3f(0.0);
    let frame = own_frame(in, front);
    var veil_: vec2f = (own_in.uv * vec2f(1.63, .33));
    var drops_: vec2f = (sampled(own_m.normal_texture, (veil_ + (vec2f(.008, .53) * light.own.x))).rg - .5);
    var flow_: vec2f = (sampled(own_m.normal_texture, ((veil_ * vec2f(.413, .857)) + (vec2f((-.01), .46) * light.own.x))).rg - .5);
    normal = normalize((frame * vec3f(((.46 * drops_) + (.3 * flow_)), 1.0)));
    let t0 = diffuse.rgb * (.88 + clamp(((1.652 * drops_.r) + (.73 * flow_.g)), (-.36), .957));
    diffuse.r = t0.x; diffuse.g = t0.y; diffuse.b = t0.z;
    (*s).emissive = emit + glint;
    (*s).color = diffuse.rgb;
    (*s).alpha = diffuse.a;
    (*s).normal = normal;
}
fn own_kitchenTile(in: Corner, front: bool, s: ptr<function, Surface>) {
    var diffuse = vec4f((*s).color / max(in.tint.rgb, vec3f(1e-4)), (*s).alpha);
    var normal = (*s).normal;
    var emit = (*s).emissive;
    var glint = vec3f(0.0);
    var grid_: vec2f = (own_in.uv * 8.);
    var edge_: vec2f = abs((fract((grid_ + .5)) - .5));
    var pixel_: vec2f = fwidth(grid_);
    var seam_: vec2f = (((1. - smoothstep(vec2f(.002), (vec2f(.012) + pixel_), edge_))) * ((1. - smoothstep(vec2f(.012), vec2f(.089), pixel_))));
    let t0 = diffuse.rgb * (1. - (.29 * max(seam_.x, seam_.y)));
    diffuse.r = t0.x; diffuse.g = t0.y; diffuse.b = t0.z;
    diffuse = vec4f(diffuse.rgb * in.tint.rgb, diffuse.a);
    (*s).emissive = emit + glint;
    (*s).color = diffuse.rgb;
    (*s).alpha = diffuse.a;
    (*s).normal = normal;
}
fn own_towerPanel(in: Corner, front: bool, s: ptr<function, Surface>) {
    var diffuse = vec4f((*s).color / max(in.tint.rgb, vec3f(1e-4)), (*s).alpha);
    var normal = (*s).normal;
    var emit = (*s).emissive;
    var glint = vec3f(0.0);
    var repeatX_: f32 = (own_in.uv.x * 8.41);
    var edgeX_: f32 = abs((fract((repeatX_ + .5)) - .5));
    var pixel_: f32 = fwidth(repeatX_);
    var seam_: f32 = (1. - smoothstep(.012, (.038 + pixel_), edgeX_));
    let t0 = diffuse.rgb * (1. - ((.32 * seam_) * ((1. - smoothstep(.031, .33, pixel_)))));
    diffuse.r = t0.x; diffuse.g = t0.y; diffuse.b = t0.z;
    diffuse = vec4f(diffuse.rgb * in.tint.rgb, diffuse.a);
    (*s).emissive = emit + glint;
    (*s).color = diffuse.rgb;
    (*s).alpha = diffuse.a;
    (*s).normal = normal;
}
fn own_weathered(in: Corner, front: bool, s: ptr<function, Surface>) {
    var diffuse = vec4f((*s).color, (*s).alpha);
    var normal = (*s).normal;
    var emit = (*s).emissive;
    var glint = vec3f(0.0);
    (*s).occlusion = 1.0;
    (*s).metalness = own_m.metalness;
    (*s).roughness = own_m.roughness;
    var rough = own_m.roughness;
    var stain_: vec3f = (sampled(own_m.surface_texture, (in.uv * vec2f(.63, .19))).rgb - .5);
    var fibres_: vec2f = (in.uv + (vec2f(.0014, .0036) * stain_.xy));
    var run_: vec3f = (sampled(own_m.surface_texture, (fibres_ * vec2f(5.25, .46))).rgb - .5);
    var grain_: vec4f = (sampled(own_m.surface_texture, (fibres_ * vec2f(12.6, 5.6))) - .5);
    var weather_: f32 = (((stain_.x * .29) + (run_.y * .43)) + (grain_.z * .62));
    var salts_: f32 = smoothstep(.27, .55, ((grain_.w + (stain_.z * .36)) + (run_.r * .21)));
    let t0 = diffuse.rgb * (1. + weather_);
    diffuse.r = t0.x; diffuse.g = t0.y; diffuse.b = t0.z;
    let t1 = diffuse.rgb + (vec3f(.13, .128, .116) * salts_);
    diffuse.r = t1.x; diffuse.g = t1.y; diffuse.b = t1.z;
    rough = clamp(((rough + (grain_.x * .11)) - (run_.x * .06)), .15, .95);
    normal = normalize(((normal + (.126 * grain_.xyz)) + (.09 * run_.yxz)));
    (*s).emissive = emit + glint;
    (*s).color = diffuse.rgb;
    (*s).alpha = diffuse.a;
    (*s).normal = normal;
    (*s).roughness = rough;
}
fn own_rill(in: Corner, front: bool, s: ptr<function, Surface>) {
    var diffuse = vec4f((*s).color, (*s).alpha);
    var normal = (*s).normal;
    var emit = (*s).emissive;
    var glint = vec3f(0.0);
    var gleam_: f32 = (sin((137. * (in.uv.y - light.own.x))) + (.65 * sin(((316. * (in.uv.y - light.own.x)) + .41))));
    var glint_: f32 = smoothstep(.61, 1.32, gleam_);
    let t0 = diffuse.rgb * (.61 + (.72 * glint_));
    diffuse.r = t0.x; diffuse.g = t0.y; diffuse.b = t0.z;
    diffuse.a *= (.868 + (gleam_ * .166));
    emit += (vec3f(.24, .28, .29) * glint_);
    (*s).emissive = emit + glint;
    (*s).color = diffuse.rgb;
    (*s).alpha = diffuse.a;
    (*s).normal = normal;
}
fn own_ripples(in: Corner, front: bool, s: ptr<function, Surface>) {
    var diffuse = vec4f((*s).color, (*s).alpha);
    var normal = (*s).normal;
    var emit = (*s).emissive;
    var glint = vec3f(0.0);
    let frame = own_frame(in, front);
    var wind_: vec2f = (vec2f((-.011), .024) * light.own.x);
    var chop_: vec2f = (sampled(own_m.normal_texture, (own_in.uv + wind_)).xy - .5);
    var swell_: vec2f = (sampled(own_m.normal_texture, ((own_in.uv.yx * .526) - (wind_ * .79))).yx - .5);
    normal = normalize((frame * vec3f(((.386 * chop_) + (.321 * swell_)), 1.0)));
    (*s).emissive = emit + glint;
    (*s).color = diffuse.rgb;
    (*s).alpha = diffuse.a;
    (*s).normal = normal;
}
fn own_cpaMark(in: Corner, front: bool, s: ptr<function, Surface>) {
    var diffuse = own_m.color;
    var normal = (*s).normal;
    var emit = (*s).emissive;
    var glint = vec3f(0.0);
    var ink_: vec4f = sampled(own_m.color_texture, own_in.uv);
    diffuse = mix(diffuse, vec4f(ink_.rgb, .974), vec4f(ink_.a));
    diffuse = vec4f(diffuse.rgb * in.tint.rgb, diffuse.a);
    (*s).emissive = emit + glint;
    (*s).color = diffuse.rgb;
    (*s).alpha = diffuse.a;
    (*s).normal = normal;
}
fn own_print(in: Corner, front: bool, s: ptr<function, Surface>) {
    var diffuse = own_m.color;
    var normal = (*s).normal;
    var emit = (*s).emissive;
    var glint = vec3f(0.0);
    var ink_: f32 = sampled(own_m.color_texture, own_in.uv).r;
    diffuse = mix(diffuse, vec4f(.985, .988, 1., .965), vec4f(ink_));
    diffuse = vec4f(diffuse.rgb * in.tint.rgb, diffuse.a);
    (*s).emissive = emit + glint;
    (*s).color = diffuse.rgb;
    (*s).alpha = diffuse.a;
    (*s).normal = normal;
}
fn own_financeWeave(in: Corner, front: bool, s: ptr<function, Surface>) {
    var diffuse = own_m.color;
    var normal = (*s).normal;
    var emit = (*s).emissive;
    var glint = vec3f(0.0);
    var tile_: vec2f = (own_in.uv * 1.62);
    var cell_: vec2f = floor(tile_);
    var k_: f32 = mod1((dot(cell_, vec2f(23., 31.)) + mod1((cell_.y * cell_.x), 11.)), 19.);
    var grain_: vec2f = select(tile_.yx, tile_.xy, (mod1(k_, 2.) < 1.));
    var stripe_: f32 = sin(((51. * grain_.x) + sin((8. * grain_.x))));
    stripe_ *= (1. - smoothstep(.02, .14, (fwidth(tile_.x) + fwidth(tile_.y))));
    var fibre_: vec3f = vec3f((1. + (.13 * stripe_)));
    var gold_: f32 = step(.36, fract(((3. * tile_.x) + (.17 * k_))));
    fibre_ *= mix(vec3f(.76, .71, .56), vec3f(1.25, 1.01, .047), vec3f(max((.9 * gold_), step(12., k_))));
    let t0 = diffuse.rgb * (sampled(own_m.color_texture, grain_).rgb * fibre_);
    diffuse.r = t0.x; diffuse.g = t0.y; diffuse.b = t0.z;
    diffuse = vec4f(diffuse.rgb * in.tint.rgb, diffuse.a);
    (*s).emissive = emit + glint;
    (*s).color = diffuse.rgb;
    (*s).alpha = diffuse.a;
    (*s).normal = normal;
}
fn own_cubeWeave(in: Corner, front: bool, s: ptr<function, Surface>) {
    var diffuse = own_m.color;
    var normal = (*s).normal;
    var emit = (*s).emissive;
    var glint = vec3f(0.0);
    var tile_: vec2f = (own_in.uv * 1.62);
    var cell_: vec2f = floor(tile_);
    var k_: f32 = mod1((dot(cell_, vec2f(23., 31.)) + mod1((cell_.y * cell_.x), 11.)), 19.);
    var grain_: vec2f = select(tile_.yx, tile_.xy, (mod1(k_, 2.) < 1.));
    var stripe_: f32 = sin(((51. * grain_.x) + sin((8. * grain_.x))));
    stripe_ *= (1. - smoothstep(.02, .14, (fwidth(tile_.x) + fwidth(tile_.y))));
    var fibre_: vec3f = vec3f((1. + (.13 * stripe_)));
    fibre_ *= select(select(vec3f(1.26, .84, .387), vec3f(1.19, .52, .27), (k_ < 11.)), vec3f(.96, .22, .162), (k_ < 5.));
    let t0 = diffuse.rgb * (sampled(own_m.color_texture, grain_).rgb * fibre_);
    diffuse.r = t0.x; diffuse.g = t0.y; diffuse.b = t0.z;
    diffuse = vec4f(diffuse.rgb * in.tint.rgb, diffuse.a);
    (*s).emissive = emit + glint;
    (*s).color = diffuse.rgb;
    (*s).alpha = diffuse.a;
    (*s).normal = normal;
}
fn own_deckWeave(in: Corner, front: bool, s: ptr<function, Surface>) {
    var diffuse = own_m.color;
    var normal = (*s).normal;
    var emit = (*s).emissive;
    var glint = vec3f(0.0);
    var tile_: vec2f = (own_in.uv * 1.62);
    var cell_: vec2f = floor(tile_);
    var k_: f32 = mod1((dot(cell_, vec2f(23., 31.)) + mod1((cell_.y * cell_.x), 11.)), 19.);
    var grain_: vec2f = select(tile_.yx, tile_.xy, (mod1(k_, 2.) < 1.));
    var stripe_: f32 = sin(((51. * grain_.x) + sin((8. * grain_.x))));
    stripe_ *= (1. - smoothstep(.02, .14, (fwidth(tile_.x) + fwidth(tile_.y))));
    var fibre_: vec3f = vec3f((1. + (.13 * stripe_)));
    fibre_ *= select(select(select(vec3f(1.023, 1.004, .965), vec3f(.557, .809, .986), (k_ < 14.)), vec3f(1.09, .898, .505), (k_ < 9.)), vec3f(.52, .52, .53), (k_ < 4.));
    let t0 = diffuse.rgb * (sampled(own_m.color_texture, grain_).rgb * fibre_);
    diffuse.r = t0.x; diffuse.g = t0.y; diffuse.b = t0.z;
    diffuse = vec4f(diffuse.rgb * in.tint.rgb, diffuse.a);
    (*s).emissive = emit + glint;
    (*s).color = diffuse.rgb;
    (*s).alpha = diffuse.a;
    (*s).normal = normal;
}
fn own_battens(in: Corner, front: bool, s: ptr<function, Surface>) {
    var diffuse = own_m.color;
    var normal = (*s).normal;
    var emit = (*s).emissive;
    var glint = vec3f(0.0);
    diffuse *= sampled(own_m.color_texture, (own_in.uv.yx * vec2f(.441, .931)));
    var pitch_: f32 = (own_in.uv.y * 29.46);
    var f_: f32 = max(.001, fwidth(pitch_));
    var d_: f32 = (fract((pitch_ + .5)) - .5);
    var shadow_: f32 = (1. - smoothstep((.049 - (f_ * .53)), (.117 + (f_ * .53)), abs(d_)));
    var lip_: f32 = (1. - smoothstep(0., (.091 + (f_ * .47)), abs((d_ - .157))));
    var profile_: f32 = mix(.901, ((1. - (.746 * shadow_)) + (.263 * lip_)), (1. - smoothstep(.24, .95, f_)));
    let t0 = (profile_ * ((diffuse.rgb + vec3f(.158, .103, .038))));
    diffuse.r = t0.x; diffuse.g = t0.y; diffuse.b = t0.z;
    diffuse = vec4f(diffuse.rgb * in.tint.rgb, diffuse.a);
    (*s).emissive = emit + glint;
    (*s).color = diffuse.rgb;
    (*s).alpha = diffuse.a;
    (*s).normal = normal;
}
fn own_blockwork(in: Corner, front: bool, s: ptr<function, Surface>) {
    var diffuse = vec4f((*s).color / max(in.tint.rgb, vec3f(1e-4)), (*s).alpha);
    var normal = (*s).normal;
    var emit = (*s).emissive;
    var glint = vec3f(0.0);
    var joint_: vec2f = (own_in.uv * vec2f(3.865, 15.46));
    var fw_: vec2f = max(vec2f(.00001), fwidth(joint_));
    joint_.x += (.5 * mod1(floor(joint_.y), 2.));
    var distanceToEdge_: vec2f = abs((fract((joint_ + .5)) - .5));
    var line_: vec2f = (1. - smoothstep((vec2f(.003, .011) - (fw_ * .49)), (vec2f(.011, .042) + (fw_ * .49)), distanceToEdge_));
    line_ *= min(vec2f(1.), (vec2f(.014, .052) / fw_));
    let t0 = diffuse.rgb * (.872 + (.038 * mod1(floor(joint_.y), 6.)));
    diffuse.r = t0.x; diffuse.g = t0.y; diffuse.b = t0.z;
    let t1 = diffuse.rgb + (vec3f(.067, .061, .056) * max((.43 * line_.x), line_.y));
    diffuse.r = t1.x; diffuse.g = t1.y; diffuse.b = t1.z;
    diffuse = vec4f(diffuse.rgb * in.tint.rgb, diffuse.a);
    (*s).emissive = emit + glint;
    (*s).color = diffuse.rgb;
    (*s).alpha = diffuse.a;
    (*s).normal = normal;
}
fn own_limestone(in: Corner, front: bool, s: ptr<function, Surface>) {
    var diffuse = vec4f((*s).color / max(in.tint.rgb, vec3f(1e-4)), (*s).alpha);
    var normal = (*s).normal;
    var emit = (*s).emissive;
    var glint = vec3f(0.0);
    var grid_: vec2f = (own_in.uv * 2.222);
    var fw_: vec2f = max(vec2f(.0001), fwidth(grid_));
    var seam_: vec2f = (1. - smoothstep((vec2f(.001) - (fw_ * .55)), (vec2f(.006) + (fw_ * .55)), abs((fract((grid_ + .5)) - .5))));
    var tint_: f32 = (mod1(((2. * floor(grid_.x)) + (3. * floor(grid_.y))), 7.) * .011);
    let t0 = (mix(diffuse.rgb, vec3f(.562, .533, .482), vec3f(.46)) * (((1.035 - tint_) - (.21 * max(seam_.x, seam_.y)))));
    diffuse.r = t0.x; diffuse.g = t0.y; diffuse.b = t0.z;
    diffuse = vec4f(diffuse.rgb * in.tint.rgb, diffuse.a);
    (*s).emissive = emit + glint;
    (*s).color = diffuse.rgb;
    (*s).alpha = diffuse.a;
    (*s).normal = normal;
}
fn own_webbing(in: Corner, front: bool, s: ptr<function, Surface>) {
    var diffuse = own_m.color;
    var normal = (*s).normal;
    var emit = (*s).emissive;
    var glint = vec3f(0.0);
    var thread_: vec2f = (own_in.uv * vec2f(87., 111.));
    var d_: vec2f = abs((fract(thread_) - .5));
    var nearSeat_: f32 = (1. - smoothstep(.29, .98, max(fwidth(thread_.x), fwidth(thread_.y))));
    var weave_: f32 = (1. - ((.44 * nearSeat_) * step(.28, min(d_.x, d_.y))));
    let t0 = diffuse.rgb * weave_;
    diffuse.r = t0.x; diffuse.g = t0.y; diffuse.b = t0.z;
    diffuse = vec4f(diffuse.rgb * in.tint.rgb, diffuse.a);
    (*s).emissive = emit + glint;
    (*s).color = diffuse.rgb;
    (*s).alpha = diffuse.a;
    (*s).normal = normal;
}
fn own_perforations(in: Corner, front: bool, s: ptr<function, Surface>) {
    var diffuse = own_m.color;
    var normal = (*s).normal;
    var emit = (*s).emissive;
    var glint = vec3f(0.0);
    var grid_: vec2f = (own_in.uv * vec2f(15., 7.));
    var p_: vec2f = abs((fract(grid_) - .5));
    var hole_: f32 = max(p_.x, p_.y);
    var edge_: f32 = max(fwidth(grid_.x), fwidth(grid_.y));
    var fade_: f32 = (1. - smoothstep(.33, .9, edge_));
    var rim_: f32 = (1. - smoothstep(.073, (.135 + (edge_ * .48)), hole_));
    let t0 = diffuse.rgb * (1. - ((.86 * rim_) * fade_));
    diffuse.r = t0.x; diffuse.g = t0.y; diffuse.b = t0.z;
    diffuse = vec4f(diffuse.rgb * in.tint.rgb, diffuse.a);
    (*s).emissive = emit + glint;
    (*s).color = diffuse.rgb;
    (*s).alpha = diffuse.a;
    (*s).normal = normal;
}
fn own_ivoryStone(in: Corner, front: bool, s: ptr<function, Surface>) {
    var diffuse = vec4f((*s).color / max(in.tint.rgb, vec3f(1e-4)), (*s).alpha);
    var normal = (*s).normal;
    var emit = (*s).emissive;
    var glint = vec3f(0.0);
    let t0 = ((.16 * diffuse.rgb) + vec3f(.676, .683, .691));
    diffuse.r = t0.x; diffuse.g = t0.y; diffuse.b = t0.z;
    diffuse = vec4f(diffuse.rgb * in.tint.rgb, diffuse.a);
    (*s).emissive = emit + glint;
    (*s).color = diffuse.rgb;
    (*s).alpha = diffuse.a;
    (*s).normal = normal;
}
fn own_iconBrick(in: Corner, front: bool, s: ptr<function, Surface>) {
    var diffuse = own_m.color;
    var normal = (*s).normal;
    var emit = (*s).emissive;
    var glint = vec3f(0.0);
    var fleck_: vec3f = sampled(own_m.color_texture, own_in.uv).rgb;
    var level_: f32 = dot(fleck_, vec3f(.24, .65, .11));
    var course_: vec2f = vec2f((own_in.uv.x * 7.), (own_in.uv.y * 19.));
    var blur_: vec2f = max(vec2f(.0001), fwidth(course_));
    course_.x += (mod1(floor(course_.y), 2.) * .5);
    var seam_: vec2f = abs((fract((course_ + .5)) - .5));
    var joint_: vec2f = (((1. - smoothstep(vec2f(.002), (vec2f(.024, .052) + (.6 * blur_)), seam_))) * ((1. - smoothstep(vec2f(.25), vec2f(.98), blur_))));
    let t0 = diffuse.rgb * (((.863 + (.548 * level_))) - (.327 * max(joint_.x, joint_.y)));
    diffuse.r = t0.x; diffuse.g = t0.y; diffuse.b = t0.z;
    diffuse = vec4f(diffuse.rgb * in.tint.rgb, diffuse.a);
    (*s).emissive = emit + glint;
    (*s).color = diffuse.rgb;
    (*s).alpha = diffuse.a;
    (*s).normal = normal;
}
fn own_maple(in: Corner, front: bool, s: ptr<function, Surface>) {
    var diffuse = vec4f((*s).color / max(in.tint.rgb, vec3f(1e-4)), (*s).alpha);
    var normal = (*s).normal;
    var emit = (*s).emissive;
    var glint = vec3f(0.0);
    var court_: vec2f = (vec2f(own_in.uv.x, (1.0 - own_in.uv.y)) * vec2f(.674, 1.792));
    var absolute_: vec2f = abs(court_);
    var timber_: f32 = dot(diffuse.rgb, vec3f(.8, .34, .126));
    var maple_: vec3f = (vec3f(.274, .144, .034) + (vec3f(2.481, 1.49, .517) * timber_));
    var w_: vec2f = max(fwidth(court_), vec2f(.009));
    var vball_: f32 = (1.0 - smoothstep((-.019), .019, max((absolute_.x - 4.5), (absolute_.y - 9.0))));
    maple_ += (vec3f(.119, .116, .09) * vball_);
    var lane_: f32 = select(select(select(30.463, 11.41, (court_.y < 21.205)), 0.0, (court_.y < 5.03)), (-11.41), (court_.y < (-5.03)));
    var point_: vec2f = vec2f(absolute_.x, abs((court_.y - lane_)));
    var crossLine_: f32 = min(abs((point_.x - 14.)), abs((point_.y - 7.5)));
    var d_: f32 = min(crossLine_, point_.x);
    d_ = min(d_, abs((length(point_) - 1.8)));
    d_ = min(d_, abs((length((point_ - vec2f(12.425, 0.))) - 6.75)));
    d_ = min(d_, abs((length((point_ - vec2f(8.2, 0.))) - 1.8)));
    d_ = min(d_, abs(max((8.2 - point_.x), (point_.y - 2.45))));
    var width_: f32 = clamp(max(w_.x, w_.y), .008, .093);
    var lines_: f32 = (1.0 - smoothstep((.023 - (width_ * .5)), (.026 + (width_ * .5)), d_));
    if ((point_.x < 14.035) && (point_.y < 7.535)) {
        maple_ *= (1.0 - (lines_ * (select(.352, .688, (lane_ > 20.)))));
    }
    var coat_: vec4f = sampled(own_m.emissive_texture, clamp(((court_ / vec2f(18., 32.)) + .5), vec2f(0.), vec2f(1.)));
    let t0 = mix(maple_, (coat_.rgb * ((.927 + (timber_ * .406)))), vec3f(coat_.a));
    diffuse.r = t0.x; diffuse.g = t0.y; diffuse.b = t0.z;
    var baseEdge_: vec2f = (absolute_ - vec2f(select(10.194, 9.05, (court_.x < 0.)), 14.512));
    var pad_: vec2f = (abs(vec2f(court_.x, (absolute_.y - 16.422))) - vec2f(.612, 1.224));
    var gap_: f32 = min(length(max(vec2f((-baseEdge_.x), baseEdge_.y), vec2f(0.))), length(max(pad_, vec2f(0.))));
    let t1 = diffuse.rgb * (.53 + (.47 * smoothstep((-.031), .62, gap_)));
    diffuse.r = t1.x; diffuse.g = t1.y; diffuse.b = t1.z;
    diffuse = vec4f(diffuse.rgb * in.tint.rgb, diffuse.a);
    var lit0 = vec3f(0.0);
    var lit1 = vec3f(1.0);
    var deltaXZ_: vec2f = (view.eye.xz + vec2f(97., 206.));
    var eye_: vec2f = ((mat2x2f(.728956, (-.684561), .684561, .728956) * deltaXZ_) - vec2f(2.43, .525));
    var eyeY_: f32 = max(.33, (view.eye.y + 2.427));
    var impact_: vec2f = (court_ + (((court_ - eye_)) * ((11.945 / eyeY_))));
    var draw_: f32 = (1.0 - smoothstep(18.83, 19.45, max(abs(impact_.x), abs(impact_.y))));
    impact_ += (((timber_ - .19)) * vec2f(.86, .63));
    var lens_: vec2f = abs((mod2((impact_ + 2.25), vec2f(4.5)) - 2.25));
    lens_ = (max((lens_ - vec2f(.421, .109)), vec2f(0.)) * vec2f(2.74, 3.12));
    var glint_: f32 = (exp2((-dot(lens_, lens_))) * draw_);
    var fre_: f32 = (1.0 - (eyeY_ * inverseSqrt((dot((court_ - eye_), (court_ - eye_)) + (eyeY_ * eyeY_)))));
    lit0 -= (vec3f(0.0) * .819);
    lit1 -= (vec3f(0.0) * .819);
    lit0 += (((vec3f(1., .985, .932) * glint_) * ((.115 + ((.88 * fre_) * fre_)))) * ((.293 + (3.01 * timber_))));
    lit1 += (((vec3f(1., .985, .932) * glint_) * ((.115 + ((.88 * fre_) * fre_)))) * ((.293 + (3.01 * timber_))));
    let gain = lit1 - lit0;
    (*s).gain = gain;
    (*s).emissive = emit * gain + lit0 + glint;
    (*s).color = diffuse.rgb;
    (*s).alpha = diffuse.a;
    (*s).normal = normal;
    (*s).shine = 0.181;
}
fn own_poolWater(in: Corner, front: bool, s: ptr<function, Surface>) {
    var diffuse = vec4f((*s).color, (*s).alpha);
    var normal = (*s).normal;
    var emit = (*s).emissive;
    var glint = vec3f(0.0);
    (*s).occlusion = 1.0;
    (*s).metalness = own_m.metalness;
    (*s).roughness = own_m.roughness;
    var lit0 = vec3f(0.0);
    var lit1 = vec3f(1.0);
    var eye_: vec2f = (mat2x2f(.728956, (-.684561), .684561, .728956) * ((view.eye.xz + vec2f(97., 206.))));
    var delta_: vec2f = (eye_ - (vec2f(in.uv.x, 1.0 - in.uv.y) * vec2f(26.0, 28.0) - vec2f(10.0, 71.0)));
    var dy_: f32 = max(.045, (view.eye.y + 2.529));
    var viewRay_: vec3f = normalize(vec3f(delta_.x, dy_, delta_.y));
    var a_: vec4f = sampled(own_m.surface_texture, (((vec2f(in.uv.x, 1.0 - in.uv.y) * vec2f(26.0, 28.0) - vec2f(10.0, 71.0)) * .387) + (vec2f(.03125, .015625) * light.own.y)));
    var b_: vec4f = sampled(own_m.surface_texture, (((vec2f(in.uv.x, 1.0 - in.uv.y) * vec2f(26.0, 28.0) - vec2f(10.0, 71.0)).yx * .738) - (vec2f(.015625, .03125) * light.own.y)));
    var slopes_: vec2f = ((((a_.rg - .5)) * .104) + (((b_.gr - .5)) * .071));
    var normal_: vec3f = normalize(vec3f(slopes_.x, 1., slopes_.y));
    var ray_: vec3f = refract((-viewRay_), normal_, .751);
    var deep_: f32 = (1. - smoothstep((-60.4), (-59.6), (vec2f(in.uv.x, 1.0 - in.uv.y) * vec2f(26.0, 28.0) - vec2f(10.0, 71.0)).y));
    var low_: vec2f = vec2f(select((-8.96), 3.086, ((vec2f(in.uv.x, 1.0 - in.uv.y) * vec2f(26.0, 28.0) - vec2f(10.0, 71.0)).y < (-59.63))), select((-69.86), (-59.63), ((vec2f(in.uv.x, 1.0 - in.uv.y) * vec2f(26.0, 28.0) - vec2f(10.0, 71.0)).x < 3.086)));
    var high_: vec2f = vec2f(13.9, (-44.94));
    var floorAt_: vec2f = ((vec2f(in.uv.x, 1.0 - in.uv.y) * vec2f(26.0, 28.0) - vec2f(10.0, 71.0)) + (ray_.xz * ((((1.6 + (deep_ * 1.54))) / max(.2, (-ray_.y))))));
    var wallDepth_: f32 = length((floorAt_ - clamp(floorAt_, low_, high_)));
    var p_: vec2f = clamp(floorAt_, low_, high_);
    var lane_: f32 = abs((mod1(((-p_.y) - 44.946), 2.448) - 1.224));
    var end_: f32 = (abs((p_.x - 2.47)) - 9.49);
    var turn_: f32 = max((abs(end_) - .115), (lane_ - .603));
    var stripe_: f32 = min(max(end_, (lane_ - .12)), turn_);
    var aa_: f32 = clamp((fwidth(stripe_) * .56), .006, .082);
    var paint_: f32 = (((1. - smoothstep((-aa_), aa_, stripe_))) * step((-59.624), p_.y));
    var seam_: vec2f = abs((fract((p_ * 19.685)) - .5));
    var tile_: f32 = smoothstep(.399, .489, max(seam_.x, seam_.y));
    var ripple_: f32 = ((a_.b * b_.a) + (a_.a * b_.b));
    var blue_: vec3f = mix(vec3f(.097, .317, .389), vec3f(.036, .196, .259), vec3f(deep_));
    blue_ *= mix(1., .78, smoothstep(.03, .31, wallDepth_));
    blue_ *= (1. - ((tile_ * .091) * ((1. - smoothstep(2., 6., length(delta_))))));
    blue_ = mix(blue_, vec3f(.012, .046, .077), vec3f((paint_ * .975)));
    blue_ *= ((.937 + (.133 * a_.g)) + (.31 * ripple_));
    var mirror_: vec3f = reflect((-viewRay_), normal_);
    var hit_: vec2f = ((vec2f(in.uv.x, 1.0 - in.uv.y) * vec2f(26.0, 28.0) - vec2f(10.0, 71.0)) + (mirror_.xz * ((7.41 / max(.032, mirror_.y)))));
    var bay_: f32 = floor((((hit_.y + 73.343)) / 3.043));
    var first_: f32 = select((-7.415), (-10.536), (mod1(bay_, 2.) > .5));
    var nearest_: vec2f = (mod2(((hit_ - vec2f(first_, (-71.81))) + vec2f(3.121, 1.5215)), vec2f(6.242, 3.043)) - vec2f(3.121, 1.5215));
    var room_: f32 = (1. - smoothstep(0., .94, max((abs((hit_.x - 2.47)) - 14.89), (abs((hit_.y + 55.269)) - 18.714))));
    var beam_: f32 = smoothstep(1.361, 1.513, abs(nearest_.y));
    var light_: f32 = (1. - smoothstep(.098, .541, length(nearest_)));
    var fresnel_: f32 = pow((1. - clamp(dot(normal_, viewRay_), 0., 1.)), 4.);
    var ceiling_: vec3f = mix(vec3f(.374, .407, .441), vec3f(.065, .097, .133), vec3f(beam_));
    var span_: vec2f = mix(vec2f((-12.426), (-74.713)), vec2f(17.366, (-39.5)), step(vec2f(0.), mirror_.xz));
    var bound_: vec2f = (abs((span_ - (vec2f(in.uv.x, 1.0 - in.uv.y) * vec2f(26.0, 28.0) - vec2f(10.0, 71.0)))) / max(abs(mirror_.xz), vec2f(.001)));
    var wallY_: f32 = (min(bound_.x, bound_.y) * mirror_.y);
    var gallery_: f32 = (step(bound_.y, bound_.x) * step(0., mirror_.z));
    var tileTone_: vec3f = mix(vec3f(.303, .313, .339), vec3f(.156, .184, .212), vec3f(smoothstep(1.7, 2.1, wallY_)));
    var wall_: vec3f = mix(tileTone_, vec3f(.081, .092, .126), vec3f((gallery_ * smoothstep(2.19, 2.36, wallY_))));
    var reflected_: vec3f = mix(wall_, ceiling_, vec3f(room_));
    var result_: vec3f = (mix(blue_, reflected_, vec3f((.064 + (.694 * fresnel_)))) + (((vec3f(1., .946, .87) * light_) * room_) * ((.482 + (1.133 * fresnel_)))));
    lit0 = result_;
    lit1 = result_;
    let gain = lit1 - lit0;
    (*s).gain = gain;
    (*s).emissive = emit * gain + lit0 + glint;
    (*s).color = diffuse.rgb;
    (*s).alpha = diffuse.a;
    (*s).normal = normal;
    (*s).unlit = true; (*s).color = vec3f(0.0);
}
fn s50_localE6(p_in: vec2f) -> vec2f {
    var p_ = p_in;
    return vec2f(dot((vec2f(0.9997742272460676, 0.021248400752254277) * vec2f(1., (-1.))), p_), dot(vec2f(0.9997742272460676, 0.021248400752254277).yx, p_));
}
fn s50_pane6(p_in: f32, l_in: f32, r_in: f32, w_in: f32) -> f32 {
    var p_ = p_in; var l_ = l_in; var r_ = r_in; var w_ = w_in;
    return (smoothstep((l_ - w_), (l_ + w_), p_) * ((1. - smoothstep((r_ - w_), (r_ + w_), p_))));
}
fn own_graphiteFloor(in: Corner, front: bool, s: ptr<function, Surface>) {
    var diffuse = vec4f((*s).color, (*s).alpha);
    var normal = (*s).normal;
    var emit = (*s).emissive;
    var glint = vec3f(0.0);
    let to_eye = view.eye - in.world;
    var lit0 = vec3f(0.0);
    var lit1 = vec3f(1.0);
    var loc_: vec3f = (view.eye - (vec4f(to_eye, 0.)).xyz);
    var pos6_: vec2f = s50_localE6((loc_.xz - vec2f(465.04, -34.96)));
    var look6_: vec2f = (pos6_ - s50_localE6((view.eye.xz - vec2f(465.04, -34.96))));
    var elevation_: f32 = (view.eye.y - loc_.y);
    var shine_: f32 = 0.;
    if ((((pos6_.y < 7.08) && (pos6_.x > 5.08)) && (pos6_.x < 33.26)) && (elevation_ > .034)) {
        var below_: bool = (loc_.y < ((6.567 - .1)));
        var second_: bool = (abs((loc_.y - 6.567)) < .12);
        var ray6_: vec2f = (look6_ / elevation_);
        var north6_: f32 = (((pos6_.y - .782)) / max((-ray6_.y), .002));
        var east6_: f32 = (((33.25 - pos6_.x)) / max(.002, ray6_.x));
        var west6_: f32 = (((pos6_.x - 5.12)) / max(.002, (-ray6_.x)));
        var side6_: f32 = min(east6_, west6_);
        var endView_: bool = (side6_ < north6_);
        var dist6_: f32 = min(side6_, north6_);
        var hit6_: vec2f = (pos6_ + (ray6_ * dist6_));
        var fuzz6_: f32 = min(1.14, ((.13 + (.041 * length(look6_))) + (.088 * dist6_)));
        var reveal6_: f32 = s50_pane6(dist6_, .131, select(3.11, 7.89, below_), fuzz6_);
        if endView_ {
            var v6_: f32 = hit6_.y;
            if (((east6_ < west6_) && !below_) && !second_) {
                shine_ = ((s50_pane6(v6_, 1.444, 2.327, fuzz6_) + s50_pane6(v6_, 3.207, 4.91, fuzz6_)) + s50_pane6(v6_, 6.157, 7.044, fuzz6_));
            } else {
                if (below_ || second_) {
                    shine_ = (.78 * s50_pane6(v6_, .84, 7.14, fuzz6_));
                }
            }
        } else {
            var m6_: f32 = (abs((fract(((((hit6_.x - 7.506)) / 5.838) + .5)) - .5)) * 5.838);
            var bay6_: f32 = (abs((fract(((((hit6_.x - 5.63)) / 1.697) + .5)) - .5)) * 1.697);
            shine_ = (((select(.42, .85, (below_ || second_))) * smoothstep((.29 - fuzz6_), (.45 + fuzz6_), m6_)) * ((.67 + (.33 * smoothstep((.017 - fuzz6_), (.041 + fuzz6_), bay6_)))));
        }
        shine_ *= ((reveal6_ * ((1. - smoothstep(6., 16., length(look6_))))) / ((1. + (fuzz6_ * 1.25))));
    }
    lit0 += (vec3f(.244, .275, .316) * shine_);
    lit1 += (vec3f(.244, .275, .316) * shine_);
    let gain = lit1 - lit0;
    (*s).gain = gain;
    (*s).emissive = emit * gain + lit0 + glint;
    (*s).color = diffuse.rgb;
    (*s).alpha = diffuse.a;
    (*s).normal = normal;
}
fn s51_fluorescent(hit_in: vec2f, center_in: f32, first_in: f32, last_in: f32, spacing_in: f32, spread_in: f32) -> f32 {
    var hit_ = hit_in; var center_ = center_in; var first_ = first_in; var last_ = last_in; var spacing_ = spacing_in; var spread_ = spread_in;
    var end_: f32 = clamp(floor(((((hit_.y - first_)) / spacing_) + .5)), 0., last_);
    var d_: vec2f = (abs((hit_ - vec2f(center_, (first_ + (spacing_ * end_))))) - vec2f(.566, .181));
    return (((1. - smoothstep((-spread_), spread_, d_.x))) * ((1. - smoothstep((-spread_), spread_, d_.y))));
}
fn own_workshopVinyl(in: Corner, front: bool, s: ptr<function, Surface>) {
    var diffuse = vec4f((*s).color, (*s).alpha);
    var normal = (*s).normal;
    var emit = (*s).emissive;
    var glint = vec3f(0.0);
    let to_eye = view.eye - in.world;
    var lit0 = vec3f(0.0);
    var lit1 = vec3f(1.0);
    var p3_: vec3f = (view.eye - (vec4f(to_eye, 0.)).xyz);
    var v3_: vec3f = (view.eye - p3_);
    var d3_: f32 = length(v3_);
    var reflection_: f32 = 0.;
    if (((v3_.y > .015) && (d3_ < 20.)) && (p3_.y > 6.042)) {
        var hit_: vec2f = (p3_.xz - ((v3_.xz * 2.794) / max(.01, v3_.y)));
        var blur_: f32 = min(.672, (.062 + (.048 * d3_)));
        if (((p3_.z > 37.74) && (hit_.y > 38.53)) && (hit_.y < 40.94)) {
            reflection_ = s51_fluorescent(hit_.yx, 39.758, 270.71, 6., 3.1, blur_);
        } else {
            if ((((p3_.z < 16.12) && (hit_.y > 13.68)) && (hit_.y < 16.04)) && ((v3_.x * v3_.x) > (v3_.z * v3_.z))) {
                reflection_ = s51_fluorescent(hit_.yx, 14.879, 258.956, 3., 2.921, blur_);
            } else {
                if (((p3_.x > 265.7) && (hit_.x > 266.45)) && (hit_.x < 269.0)) {
                    reflection_ = s51_fluorescent(hit_, 267.768, 17.39, 7., 3.142, blur_);
                } else {
                    if (((p3_.x < 262.) && (hit_.x > 259.07)) && (hit_.x < 261.47)) {
                        reflection_ = s51_fluorescent(hit_, 260.224, (-5.05), 5., 3.111, blur_);
                    }
                }
            }
        }
        reflection_ *= (.39 / max(.39, (blur_ * 2.5)));
    }
    var tile3_: vec2f = (p3_.xz / .3048);
    var edge3_: vec2f = abs((fract((tile3_ + .5)) - .5));
    var seam3_: vec2f = (1. - smoothstep(vec2f(.001), (.004 + fwidth(tile3_)), edge3_));
    var ink3_: vec2f = (seam3_ * min(vec2f(1.), (.005 / max(vec2f(.001), fwidth(tile3_)))));
    lit0 = ((lit0 * vec3f(1.244, 1.037, .845)) * ((1. - (.19 * max(ink3_.x, ink3_.y)))));
    lit1 = ((lit1 * vec3f(1.244, 1.037, .845)) * ((1. - (.19 * max(ink3_.x, ink3_.y)))));
    lit0 += (reflection_ * vec3f(.627, .533, .417));
    lit1 += (reflection_ * vec3f(.627, .533, .417));
    let gain = lit1 - lit0;
    (*s).gain = gain;
    (*s).emissive = emit * gain + lit0 + glint;
    (*s).color = diffuse.rgb;
    (*s).alpha = diffuse.a;
    (*s).normal = normal;
}
fn own_acousticTile(in: Corner, front: bool, s: ptr<function, Surface>) {
    var diffuse = vec4f((*s).color, (*s).alpha);
    var normal = (*s).normal;
    var emit = (*s).emissive;
    var glint = vec3f(0.0);
    var facing_: vec3f = (vec4f(normal, 0.)).xyz;
    var coords_: vec2f = (in.world.xz / 0.6096);
    var fw_: vec2f = max(fwidth(coords_), vec2f(.0001));
    var sides_: vec2f = abs((fract((coords_ + .5)) - .5));
    var seams_: vec2f = (1. - smoothstep((vec2f(.004) - (fw_ * .5)), (vec2f(.008) + (fw_ * .5)), sides_));
    seams_ *= min(vec2f(1.), (vec2f(.012) / fw_));
    if (facing_.y < (-.97)) {
        let t0 = diffuse.rgb * (1. - (.379 * max(seams_.x, seams_.y)));
        diffuse.r = t0.x; diffuse.g = t0.y; diffuse.b = t0.z;
    }
    (*s).emissive = emit + glint;
    (*s).color = diffuse.rgb;
    (*s).alpha = diffuse.a;
    (*s).normal = normal;
}
fn own_loopCarpet(in: Corner, front: bool, s: ptr<function, Surface>) {
    var diffuse = vec4f((*s).color / max(in.tint.rgb, vec3f(1e-4)), (*s).alpha);
    var normal = (*s).normal;
    var emit = (*s).emissive;
    var glint = vec3f(0.0);
    var loopPos_: vec2f = (own_in.uv * 3.321);
    var tile_: vec2f = fract(loopPos_);
    var distanceToArc_: f32 = abs((min(length(tile_), length((vec2f(1.) - tile_))) - .5));
    var fw_: f32 = clamp((fwidth(loopPos_.x) + fwidth(loopPos_.y)), .002, .32);
    var yarn_: f32 = (1. - smoothstep((.033 - (.5 * fw_)), (.033 + (.5 * fw_)), distanceToArc_));
    var hairline_: f32 = (1. - smoothstep((.012 - (.5 * fw_)), (.012 + (.5 * fw_)), abs((distanceToArc_ - .094))));
    let t0 = diffuse.rgb * mix(((1. - (yarn_ * .53)) - (hairline_ * .251)), .92, smoothstep(.146, .32, fw_));
    diffuse.r = t0.x; diffuse.g = t0.y; diffuse.b = t0.z;
    diffuse = vec4f(diffuse.rgb * in.tint.rgb, diffuse.a);
    (*s).emissive = emit + glint;
    (*s).color = diffuse.rgb;
    (*s).alpha = diffuse.a;
    (*s).normal = normal;
}
fn own_quadBrick(in: Corner, front: bool, s: ptr<function, Surface>) {
    var diffuse = vec4f((*s).color / max(in.tint.rgb, vec3f(1e-4)), (*s).alpha);
    var normal = (*s).normal;
    var emit = (*s).emissive;
    var glint = vec3f(0.0);
    var brick_: vec2f = (own_in.uv * vec2f(2.68, 12.04));
    brick_.x += (.25 * mod1(floor(brick_.y), 4.));
    var l_: vec2f = abs((fract((brick_ + .5)) - .5));
    var fw_: vec2f = abs(fwidth(brick_));
    var shade_: f32 = fract((52.982 * fract(dot(floor(brick_), vec2f(.0671, .00583)))));
    var seams_: vec2f = (((1. - smoothstep((vec2f(.004, .018) - (fw_ * .5)), (vec2f(.007, .028) + (fw_ * .5)), l_))) * min(vec2f(1.), (vec2f(.009, .04) / max(fw_, vec2f(.00001)))));
    let t0 = mix((diffuse.rgb * vec3f(.92, .88, .82)), vec3f(.56, .487, .391), vec3f(.56));
    diffuse.r = t0.x; diffuse.g = t0.y; diffuse.b = t0.z;
    let t1 = diffuse.rgb * ((((.696 + (.713 * shade_)) + (.361 * step(.925, shade_)))) * ((1. - (.67 * max(seams_.x, seams_.y)))));
    diffuse.r = t1.x; diffuse.g = t1.y; diffuse.b = t1.z;
    diffuse = vec4f(diffuse.rgb * in.tint.rgb, diffuse.a);
    (*s).emissive = emit + glint;
    (*s).color = diffuse.rgb;
    (*s).alpha = diffuse.a;
    (*s).normal = normal;
}
fn own_interlock(in: Corner, front: bool, s: ptr<function, Surface>) {
    var diffuse = vec4f((*s).color / max(in.tint.rgb, vec3f(1e-4)), (*s).alpha);
    var normal = (*s).normal;
    var emit = (*s).emissive;
    var glint = vec3f(0.0);
    var value_: f32 = dot(diffuse.rgb, vec3f(.399, .432, .169));
    let t0 = (vec3f(.138, .139, .133) + (.719 * mix(vec3f(value_), diffuse.rgb, vec3f(.209))));
    diffuse.r = t0.x; diffuse.g = t0.y; diffuse.b = t0.z;
    diffuse = vec4f(diffuse.rgb * in.tint.rgb, diffuse.a);
    (*s).emissive = emit + glint;
    (*s).color = diffuse.rgb;
    (*s).alpha = diffuse.a;
    (*s).normal = normal;
}
fn own_pouredFloor(in: Corner, front: bool, s: ptr<function, Surface>) {
    var diffuse = vec4f((*s).color / max(in.tint.rgb, vec3f(1e-4)), (*s).alpha);
    var normal = (*s).normal;
    var emit = (*s).emissive;
    var glint = vec3f(0.0);
    let to_eye = view.eye - in.world;
    var aggregate_: f32 = dot(diffuse.rgb, vec3f(.3, .6, .1));
    let t0 = (vec3f(.304, .263, .112) * ((.914 + (.246 * aggregate_))));
    diffuse.r = t0.x; diffuse.g = t0.y; diffuse.b = t0.z;
    diffuse = vec4f(diffuse.rgb * in.tint.rgb, diffuse.a);
    var lit0 = vec3f(0.0);
    var lit1 = vec3f(1.0);
    if (((in.place.xz.y > (-23.)) && (in.place.xz.x < (-7.))) && (in.place.xz.x > (-16.))) {
        var reflected_: vec3f = reflect((-normalize(to_eye)), normal);
        var heading_: vec2f = (mat2x2f(.7289, (-.6846), .6846, .7289) * reflected_.xz);
        var overhead_: vec2f = (in.place.xz + (heading_ * ((2.41 / max(.09, reflected_.y)))));
        var nearLamp_: vec2f = vec2f((-12.773), 7.663);
        if (overhead_.y < (-10.7)) {
            nearLamp_.y = (-19.363);
        } else {
            if (overhead_.y < 7.1) {
                nearLamp_ = vec2f((-9.494), (-6.703));
            }
        }
        var shift_: vec2f = (overhead_ - nearLamp_);
        shift_.y -= (3.104 * clamp(floor(((shift_.y / 3.104) + .5)), (-1.), 4.));
        var spot_: f32 = (.384 / ((1. + (dot(shift_, shift_) * 20.))));
        glint += ((vec3f(1., .863, .655) * spot_) * smoothstep(.08, .35, reflected_.y));
    }
    let gain = lit1 - lit0;
    (*s).gain = gain;
    (*s).emissive = emit * gain + lit0 + glint;
    (*s).color = diffuse.rgb;
    (*s).alpha = diffuse.a;
    (*s).normal = normal;
}
fn own_clearPrint(in: Corner, front: bool, s: ptr<function, Surface>) {
    var diffuse = own_m.color;
    var normal = (*s).normal;
    var emit = (*s).emissive;
    var glint = vec3f(0.0);
    if (own_in.uv.x > 0.001) {
        var film_: vec4f = sampled(own_m.color_texture, own_in.uv);
        let t0 = mix(diffuse.rgb, film_.rgb, vec3f(film_.a));
        diffuse.r = t0.x; diffuse.g = t0.y; diffuse.b = t0.z;
        diffuse.a = max(diffuse.a, film_.a);
    }
    diffuse = vec4f(diffuse.rgb * in.tint.rgb, diffuse.a);
    (*s).emissive = emit + glint;
    (*s).color = diffuse.rgb;
    (*s).alpha = diffuse.a;
    (*s).normal = normal;
}
fn own_twoSidedFlag(in: Corner, front: bool, s: ptr<function, Surface>) {
    var diffuse = own_m.color;
    var normal = (*s).normal;
    var emit = (*s).emissive;
    var glint = vec3f(0.0);
    var ink_: vec2f = select(vec2f((1.0 - own_in.uv.x), own_in.uv.y), own_in.uv, front);
    diffuse *= sampled(own_m.color_texture, ink_);
    diffuse = vec4f(diffuse.rgb * in.tint.rgb, diffuse.a);
    (*s).emissive = emit + glint;
    (*s).color = diffuse.rgb;
    (*s).alpha = diffuse.a;
    (*s).normal = normal;
}
fn own_formedConcrete(in: Corner, front: bool, s: ptr<function, Surface>) {
    var diffuse = vec4f((*s).color / max(in.tint.rgb, vec3f(1e-4)), (*s).alpha);
    var normal = (*s).normal;
    var emit = (*s).emissive;
    var glint = vec3f(0.0);
    let frame = own_frame(in, front);
    var liner_: f32 = floor(((own_in.uv.x / 64.) + .5));
    var wall_: vec2f = (vec2f((own_in.uv.x - (liner_ * 64.)), (1. - own_in.uv.y)) * 2.4);
    var flute_: f32 = (wall_.x / .0635);
    var footprint_: f32 = fwidth(flute_);
    var folds_: f32 = (((1. - smoothstep(.125, .472, footprint_))) * f32((liner_ == 2.)));
    var groove_: f32 = (fract((flute_ + .5)) - .5);
    var valley_: f32 = (1. - smoothstep(.092, .238, abs(groove_)));
    var shoulder_: f32 = (sign(groove_) * ((1. - smoothstep(.011, .145, abs((abs(groove_) - .17))))));
    var grid_: vec2f = vec2f((wall_.x / 3.035), (((wall_.y - .908)) / 3.82));
    if (liner_ == 3.) {
        grid_ = (wall_ / vec2f(3.04, 2.32));
    }
    if (liner_ == 4.) {
        grid_ = vec2f((((wall_.x - .677)) / 2.996), 0.5);
    }
    var d_: vec2f = abs((fract((grid_ + .5)) - .5));
    if ((liner_ == 2.) || (liner_ == 1.)) {
        d_.y = min(d_.y, abs((fract((grid_.y + .18)) - .5)));
    }
    var fw_: vec2f = max(fwidth(grid_), vec2f(.00001));
    var seam_: vec2f = (1. - smoothstep((vec2f(.0009) - (fw_ * .5)), (vec2f(.0031) + (fw_ * .5)), d_));
    seam_ *= min(vec2f(1.), (vec2f(.0045) / fw_));
    if (liner_ == 2.) {
        seam_.x *= .27;
    }
    var joint_: f32 = max(seam_.x, seam_.y);
    var batch_: f32 = fract((43.5 * fract(dot(floor(grid_), vec2f(.0781, .0135)))));
    var face_: vec3f = mix(diffuse.rgb, vec3f(.396, .386, .353), vec3f(.39));
    if (liner_ == 2.) {
        face_ *= vec3f(.842, .816, .794);
    }
    if (liner_ == 4.) {
        face_ *= vec3f(1.28, 1.33, 1.406);
    }
    var streak_: f32 = (sampled(own_m.color_texture, (own_in.uv * vec2f(2.78, .24))).r - .156);
    var runoff_: f32 = smoothstep(.35, 1., fract((grid_.y + .18)));
    face_ *= ((.967 + (.066 * batch_)) + (streak_ * ((.897 + (2.95 * runoff_)))));
    face_ *= (1. - (.119 * ((1. - smoothstep(.0, .71, wall_.y)))));
    let t0 = ((face_ * ((1. - (.431 * joint_)))) * ((1. + (((.108 - (.612 * valley_))) * folds_))));
    diffuse.r = t0.x; diffuse.g = t0.y; diffuse.b = t0.z;
    diffuse = vec4f(diffuse.rgb * in.tint.rgb, diffuse.a);
    normal = normalize((normal - (((.799 * shoulder_) * folds_) * frame[0])));
    (*s).emissive = emit + glint;
    (*s).color = diffuse.rgb;
    (*s).alpha = diffuse.a;
    (*s).normal = normal;
}
fn own_ribbon(in: Corner, front: bool, s: ptr<function, Surface>) {
    var diffuse = vec4f((*s).color, (*s).alpha);
    var normal = (*s).normal;
    var emit = (*s).emissive;
    var glint = vec3f(0.0);
    let to_eye = view.eye - in.world;
    var lit0 = vec3f(0.0);
    var lit1 = vec3f(1.0);
    var id_: vec2f = floor(vec2f(in.uv.x, 1.0 - in.uv.y));
    var pane_: vec2f = clamp((((fract(vec2f(in.uv.x, 1.0 - in.uv.y)) - .01)) / .98), vec2f(.0), vec2f(1.));
    var seed_: f32 = fract((52.982 * fract(dot(id_, vec2f(.06711, .00583)))));
    var filterWidth_: f32 = max(.004, fwidth(vec2f(in.uv.x, 1.0 - in.uv.y).y));
    var vertical_: f32 = f32(((id_.y >= 16.) && (id_.y < 18.)));
    var lower_: f32 = f32(((id_.y >= 18.) && (id_.y < 40.)));
    var shade_: f32 = select((.055 + ((.768 * seed_) / .51)), (.905 + (.053 * seed_)), (seed_ > .51));
    shade_ *= ((1. - (.94 * lower_)));
    var cloth_: f32 = smoothstep(((1. - shade_) - filterWidth_), ((1. - shade_) + filterWidth_), pane_.y);
    var strips_: f32 = (vec2f(in.uv.x, 1.0 - in.uv.y).x * 11.5);
    var blade_: f32 = (((.5 - fract(strips_))) * ((1. - smoothstep(.18, .79, fwidth(strips_)))));
    var grazing_: f32 = pow((1. - clamp(abs(dot(normal, normalize(to_eye))), 0., 1.)), 3.);
    var inset_: vec2f = min(pane_, (1. - pane_));
    var rim_: f32 = (.55 + (.45 * smoothstep(.0, .065, min(inset_.x, inset_.y))));
    var ray_: vec2f = (vec4f(normalize(to_eye), 0.)).xy;
    var lampDistance_: f32 = abs((((pane_.y + (.19 * ray_.y)) - .683) - (.13 * seed_)));
    var lampEnd_: f32 = abs(((pane_.x + (.26 * ray_.x)) - .52));
    var ceiling_: f32 = ((.157 * step(.12, seed_)) * ((1. - smoothstep(.01, (.026 + filterWidth_), lampDistance_))));
    ceiling_ *= (1. - smoothstep(.29, .36, lampEnd_));
    var room_: vec3f = (vec3f(.012, .015, .02) + (vec3f(.89, .827, .66) * ceiling_));
    var slats_: vec3f = (vec3f(.389, .381, .349) * (((.84 + (seed_ * .217)) + ((vertical_ * .39) * blade_))));
    var contents_: vec3f = mix(room_, slats_, vec3f(cloth_));
    lit0 = ((lit0 * (((.476 + (.36 * grazing_)) - (.116 * cloth_)))) + (((contents_ * ((.414 + (.316 * pane_.y)))) * rim_) * ((1. - grazing_))));
    lit1 = ((lit1 * (((.476 + (.36 * grazing_)) - (.116 * cloth_)))) + (((contents_ * ((.414 + (.316 * pane_.y)))) * rim_) * ((1. - grazing_))));
    let gain = lit1 - lit0;
    (*s).gain = gain;
    (*s).emissive = emit * gain + lit0 + glint;
    (*s).color = diffuse.rgb;
    (*s).alpha = diffuse.a;
    (*s).normal = normal;
}
fn own_fabric(in: Corner, front: bool, s: ptr<function, Surface>) {
    var diffuse = vec4f((*s).color, (*s).alpha);
    var normal = (*s).normal;
    var emit = (*s).emissive;
    var glint = vec3f(0.0);
    var lit0 = vec3f(0.0);
    var lit1 = vec3f(1.0);
    var edge_: vec2f = (min(vec2f(in.uv.x, 1.0 - in.uv.y), (1. - vec2f(in.uv.x, 1.0 - in.uv.y))) * vec2f(2., 12.));
    var w_: f32 = min(edge_.x, edge_.y);
    var hem_: f32 = (1. - smoothstep(.013, (.021 + fwidth(w_)), w_));
    var crease_: f32 = sin((((73. * vec2f(in.uv.x, 1.0 - in.uv.y).x) + (3.2 * sin((5.1 * vec2f(in.uv.x, 1.0 - in.uv.y).y)))) + (7. * vec2f(in.uv.x, 1.0 - in.uv.y).y)));
    var visible_: f32 = (1. - smoothstep(.009, .052, fwidth(vec2f(in.uv.x, 1.0 - in.uv.y).x)));
    lit0 *= ((1. + (.32 * hem_)) + ((.086 * visible_) * crease_));
    lit1 *= ((1. + (.32 * hem_)) + ((.086 * visible_) * crease_));
    lit0 += (vec3f(.072, .003, .014) * ((1. - hem_)));
    lit1 += (vec3f(.072, .003, .014) * ((1. - hem_)));
    let gain = lit1 - lit0;
    (*s).gain = gain;
    (*s).emissive = emit * gain + lit0 + glint;
    (*s).color = diffuse.rgb;
    (*s).alpha = diffuse.a;
    (*s).normal = normal;
}
fn own_mcBrick(in: Corner, front: bool, s: ptr<function, Surface>) {
    var diffuse = vec4f((*s).color / max(in.tint.rgb, vec3f(1e-4)), (*s).alpha);
    var normal = (*s).normal;
    var emit = (*s).emissive;
    var glint = vec3f(0.0);
    var mcGray_: f32 = dot(diffuse.rgb, vec3f(.46, .39, .15));
    let t0 = (vec3f(.08, .048, .037) + (1.23 * mix(vec3f(mcGray_), diffuse.rgb, vec3f(.484))));
    diffuse.r = t0.x; diffuse.g = t0.y; diffuse.b = t0.z;
    diffuse = vec4f(diffuse.rgb * in.tint.rgb, diffuse.a);
    (*s).emissive = emit + glint;
    (*s).color = diffuse.rgb;
    (*s).alpha = diffuse.a;
    (*s).normal = normal;
}
fn own_boards(in: Corner, front: bool, s: ptr<function, Surface>) {
    var diffuse = vec4f((*s).color, (*s).alpha);
    var normal = (*s).normal;
    var emit = (*s).emissive;
    var glint = vec3f(0.0);
    var phase_: f32 = fract((in.world.y * 6.562));
    var footprint_: f32 = max(.004, fwidth((in.world.y * 6.562)));
    var lip_: f32 = smoothstep((.83 - footprint_), (.89 + footprint_), phase_);
    var seam_: f32 = (1. - smoothstep(.018, (.068 + footprint_), abs((fract((phase_ + .503)) - .5))));
    var fac_: f32 = (1. - smoothstep(.13, .57, footprint_));
    let t0 = diffuse.rgb * (.923 + (fac_ * (((((.117 * phase_) + (.149 * lip_)) - (.461 * seam_)) - .043))));
    diffuse.r = t0.x; diffuse.g = t0.y; diffuse.b = t0.z;
    (*s).emissive = emit + glint;
    (*s).color = diffuse.rgb;
    (*s).alpha = diffuse.a;
    (*s).normal = normal;
}
fn own_ribbedMetal(in: Corner, front: bool, s: ptr<function, Surface>) {
    var diffuse = vec4f((*s).color, (*s).alpha);
    var normal = (*s).normal;
    var emit = (*s).emissive;
    var glint = vec3f(0.0);
    var footprint_: f32 = max(.003, fwidth(((in.world.x + in.world.z) * 9.311)));
    var centre_: f32 = (fract(((in.world.x + in.world.z) * 9.311)) - .5);
    var edge_: f32 = (1. - smoothstep(.022, (.072 + footprint_), abs(centre_)));
    var tooth_: f32 = (1. - smoothstep(.012, (.049 + footprint_), abs((centre_ + .11))));
    var fade_: f32 = (1. - smoothstep(.22, .72, footprint_));
    let t0 = diffuse.rgb * (.963 + (fade_ * (((.159 * tooth_) - (.269 * edge_)))));
    diffuse.r = t0.x; diffuse.g = t0.y; diffuse.b = t0.z;
    (*s).emissive = emit + glint;
    (*s).color = diffuse.rgb;
    (*s).alpha = diffuse.a;
    (*s).normal = normal;
}
fn own_joints(in: Corner, front: bool, s: ptr<function, Surface>) {
    var diffuse = vec4f((*s).color, (*s).alpha);
    var normal = (*s).normal;
    var emit = (*s).emissive;
    var glint = vec3f(0.0);
    var pitch_: vec2f = mix(vec2f(.198, .098), vec2f(.612, .307), vec2f(bitcast<f32>(own_m.own_a)));
    var course_: vec2f = (vec2f((in.world.x + in.world.z), (in.world.y - .118)) / pitch_);
    var width_: vec2f = max(fwidth(course_), vec2f(.001));
    course_.x += (mod1(floor(course_.y), 2.) * .5);
    var edge_: vec2f = abs((fract((course_ + .5)) - .5));
    var seam_: vec2f = (1. - smoothstep(vec2f(0.), ((width_ * .5) + (vec2f(.0049, .006) / pitch_)), edge_));
    seam_ *= ((1. - smoothstep(vec2f(.28), vec2f(.98), width_)));
    var panel_: vec2f = abs((fract((course_ + .466)) - .5));
    var lip_: f32 = (1. - smoothstep(.009, ((width_.y * .61) + .031), panel_.y));
    let t0 = diffuse.rgb * ((.983 - (max(seam_.x, seam_.y) * .321)) + ((lip_ * .083) * ((1. - smoothstep(.22, .63, width_.y)))));
    diffuse.r = t0.x; diffuse.g = t0.y; diffuse.b = t0.z;
    (*s).emissive = emit + glint;
    (*s).color = diffuse.rgb;
    (*s).alpha = diffuse.a;
    (*s).normal = normal;
}
fn own_wcriShingle(in: Corner, front: bool, s: ptr<function, Surface>) {
    var diffuse = vec4f((*s).color / max(in.tint.rgb, vec3f(1e-4)), (*s).alpha);
    var normal = (*s).normal;
    var emit = (*s).emissive;
    var glint = vec3f(0.0);
    var course_: f32 = dot(diffuse.rgb, vec3f(.28, .57, .15));
    let t0 = (vec3f(.029, .033, .034) + (course_ * vec3f(.49, .51, .56)));
    diffuse.r = t0.x; diffuse.g = t0.y; diffuse.b = t0.z;
    diffuse = vec4f(diffuse.rgb * in.tint.rgb, diffuse.a);
    (*s).emissive = emit + glint;
    (*s).color = diffuse.rgb;
    (*s).alpha = diffuse.a;
    (*s).normal = normal;
}
fn own_plazaSiding(in: Corner, front: bool, s: ptr<function, Surface>) {
    var diffuse = vec4f((*s).color / max(in.tint.rgb, vec3f(1e-4)), (*s).alpha);
    var normal = (*s).normal;
    var emit = (*s).emissive;
    var glint = vec3f(0.0);
    let plaza = plaza_place(in.world, u32(bitcast<f32>(own_m.own_a)));
    var band_: f32 = (plaza.y / .137);
    var fw_: f32 = max(fwidth(band_), .001);
    var bead_: f32 = abs((fract((band_ + .5)) - .5));
    var lip_: f32 = (1. - smoothstep((.015 - (fw_ * .5)), (.052 + (fw_ * .5)), bead_));
    var relief_: f32 = ((.127 * ((fract(band_) - .5))) - (.321 * lip_));
    let t0 = diffuse.rgb * (1. + (relief_ * ((1. - smoothstep(.18, .94, fw_)))));
    diffuse.r = t0.x; diffuse.g = t0.y; diffuse.b = t0.z;
    diffuse = vec4f(diffuse.rgb * in.tint.rgb, diffuse.a);
    (*s).emissive = emit + glint;
    (*s).color = diffuse.rgb;
    (*s).alpha = diffuse.a;
    (*s).normal = normal;
}
fn own_plazaShingle(in: Corner, front: bool, s: ptr<function, Surface>) {
    var diffuse = vec4f((*s).color / max(in.tint.rgb, vec3f(1e-4)), (*s).alpha);
    var normal = (*s).normal;
    var emit = (*s).emissive;
    var glint = vec3f(0.0);
    let plaza = plaza_place(in.world, u32(bitcast<f32>(own_m.own_a)));
    var n_: vec3f = abs(normalize(cross(dpdx(plaza), dpdy(plaza))));
    var p_: vec2f = (vec2f(select(plaza.z, plaza.x, (n_.z > n_.x)), (plaza.y * 3.15)) / vec2f(.354, .166));
    p_.x += (.5 * mod1(floor(p_.y), 2.));
    var a_: vec2f = fract(p_);
    var shade_: f32 = fract((sin(dot(floor(p_), vec2f(37.27, 28.44))) * 178.4));
    var w_: f32 = length(fwidth(p_));
    var edge_: f32 = max((1. - smoothstep(.029, (.068 + (w_ * .6)), a_.y)), (.74 * ((1. - smoothstep(.01, (.031 + (w_ * .37)), a_.x)))));
    var tile_: f32 = (1. + (((((.426 * shade_) - .199) - (.54 * edge_))) * ((1. - smoothstep(.38, 1.1, w_)))));
    var speck_: f32 = fract((sin(dot(floor((p_ * vec2f(23., 12.))), vec2f(9.4831, 3.114))) * 5375.057));
    let t0 = ((vec3f(.104, .068, .049) * tile_) * (((.96 + (.067 * sin(((2.47 * p_.x) + (2.15 * p_.y))))) + ((.531 * ((speck_ - .5))) * ((1. - smoothstep(.074, .33, w_)))))));
    diffuse.r = t0.x; diffuse.g = t0.y; diffuse.b = t0.z;
    diffuse = vec4f(diffuse.rgb * in.tint.rgb, diffuse.a);
    (*s).emissive = emit + glint;
    (*s).color = diffuse.rgb;
    (*s).alpha = diffuse.a;
    (*s).normal = normal;
}
fn own_plazaDiamond(in: Corner, front: bool, s: ptr<function, Surface>) {
    var diffuse = vec4f((*s).color / max(in.tint.rgb, vec3f(1e-4)), (*s).alpha);
    var normal = (*s).normal;
    var emit = (*s).emissive;
    var glint = vec3f(0.0);
    let plaza = plaza_place(in.world, u32(bitcast<f32>(own_m.own_a)));
    var p_: vec2f = (plaza.xz / .616);
    var f_: vec2f = (fract(p_) - .5);
    var dist_: f32 = (abs(f_.x) + abs(f_.y));
    var w_: f32 = max(.0005, length(fwidth(p_)));
    var ornament_: f32 = (1. - smoothstep((.228 - w_), (.228 + w_), dist_));
    var chrome_: f32 = (1. - smoothstep((.07 - w_), (.07 + w_), dist_));
    var grout_: vec2f = abs((fract(((p_ * 12.) + .5)) - .5));
    var joint_: f32 = (1. - smoothstep(.018, (.057 + (w_ * 6.)), min(grout_.x, grout_.y)));
    var blue_: vec3f = mix(vec3f(.048, .146, .252), vec3f(.77, .52, .224), vec3f(chrome_));
    let t0 = mix(vec3f(.679, .43, .183), blue_, vec3f((ornament_ * ((1. - smoothstep(.18, .57, w_))))));
    diffuse.r = t0.x; diffuse.g = t0.y; diffuse.b = t0.z;
    let t1 = diffuse.rgb * (1. - ((joint_ * .29) * ((1. - smoothstep(.009, .042, w_)))));
    diffuse.r = t1.x; diffuse.g = t1.y; diffuse.b = t1.z;
    diffuse = vec4f(diffuse.rgb * in.tint.rgb, diffuse.a);
    (*s).emissive = emit + glint;
    (*s).color = diffuse.rgb;
    (*s).alpha = diffuse.a;
    (*s).normal = normal;
}
fn own_plazaCubes(in: Corner, front: bool, s: ptr<function, Surface>) {
    var diffuse = vec4f((*s).color / max(in.tint.rgb, vec3f(1e-4)), (*s).alpha);
    var normal = (*s).normal;
    var emit = (*s).emissive;
    var glint = vec3f(0.0);
    let plaza = plaza_place(in.world, u32(bitcast<f32>(own_m.own_a)));
    var p_: vec2f = (((plaza.xy - vec2f(18.77, .067))) / .096);
    var grid_: vec2f = vec2f(1.73205, 3.);
    var a_: vec2f = (mod2(p_, grid_) - (.5 * grid_));
    var b_: vec2f = (mod2((p_ - (.5 * grid_)), grid_) - (.5 * grid_));
    var f_: vec2f = select(b_, a_, (dot(a_, a_) < dot(b_, b_)));
    var f1_: f32 = dot(abs(f_), vec2f(.5, .866025));
    var d_: f32 = (.866025 - max(f1_, abs(f_.x)));
    var gap_: f32 = abs((f_.y - (.57735 * abs(f_.x))));
    var seam_: f32 = min(d_, min(gap_, select(.99, abs(f_.x), (f_.y < 0.))));
    var ink_: f32 = select((select(1.055, .68, (f_.x < 0.))), 1.447, (f_.y > (.57735 * abs(f_.x))));
    var aa_: f32 = max(.018, length(fwidth(p_)));
    var dots_: f32 = fract((sin(dot(floor((p_ * 37.)), vec2f(.37, .728))) * 673.112));
    var cubes_: vec3f = ((vec3f(.493, .404, .333) * ink_) * ((.78 + (.38 * dots_))));
    let t0 = mix(vec3f(.491, .392, .316), mix(vec3f(.098, .077, .052), cubes_, vec3f(smoothstep(.008, (.037 + (aa_ * .44)), seam_))), vec3f((1. - smoothstep(.32, 1.2, aa_))));
    diffuse.r = t0.x; diffuse.g = t0.y; diffuse.b = t0.z;
    diffuse = vec4f(diffuse.rgb * in.tint.rgb, diffuse.a);
    (*s).emissive = emit + glint;
    (*s).color = diffuse.rgb;
    (*s).alpha = diffuse.a;
    (*s).normal = normal;
}
fn own_plazaStripes(in: Corner, front: bool, s: ptr<function, Surface>) {
    var diffuse = vec4f((*s).color / max(in.tint.rgb, vec3f(1e-4)), (*s).alpha);
    var normal = (*s).normal;
    var emit = (*s).emissive;
    var glint = vec3f(0.0);
    let plaza = plaza_place(in.world, u32(bitcast<f32>(own_m.own_a)));
    var p_: vec2f = (plaza.xz * 21.2);
    var k_: f32 = ((fract(p_.x) * 2.) - 1.);
    var grain_: f32 = (sin(((5. * p_.x) + (sin((p_.y * .161)) * .106))) * .053);
    var family_: f32 = (((.82 + (.31 * sin((floor(p_.x) * 1.158)))) + grain_) + (.31 * step(.377, k_)));
    var gap_: f32 = smoothstep(.951, 1., abs(k_));
    let t0 = mix(diffuse.rgb, (vec3f(.42, .272, .154) * ((family_ - (.43 * gap_)))), vec3f((1. - smoothstep(.36, 1., fwidth(p_.x)))));
    diffuse.r = t0.x; diffuse.g = t0.y; diffuse.b = t0.z;
    diffuse = vec4f(diffuse.rgb * in.tint.rgb, diffuse.a);
    (*s).emissive = emit + glint;
    (*s).color = diffuse.rgb;
    (*s).alpha = diffuse.a;
    (*s).normal = normal;
}
fn own_plazaStone(in: Corner, front: bool, s: ptr<function, Surface>) {
    var diffuse = vec4f((*s).color / max(in.tint.rgb, vec3f(1e-4)), (*s).alpha);
    var normal = (*s).normal;
    var emit = (*s).emissive;
    var glint = vec3f(0.0);
    let plaza = plaza_place(in.world, u32(bitcast<f32>(own_m.own_a)));
    var p_: vec2f = (plaza.zy / vec2f(.234, .057));
    p_.x += (mod1(floor(p_.y), 4.) * .367);
    var gap_: vec2f = abs((fract((p_ + .5)) - .5));
    var shade_: f32 = fract((sin(dot(floor(p_), vec2f(21.07, 42.67))) * 1854.82));
    var grain_: f32 = fract((sin(dot(floor((p_ * vec2f(44., 12.))), vec2f(.719, .63))) * 117.31));
    var seam_: f32 = max((1. - smoothstep(.012, (.028 + fwidth(p_.x)), gap_.x)), (1. - smoothstep(.026, (.079 + fwidth(p_.y)), gap_.y)));
    let t0 = diffuse.rgb * (1. + ((((((.73 * shade_) - .33) - (.22 * seam_)) + (.295 * ((grain_ - .5))))) * ((1. - smoothstep(.23, 1.35, fwidth(p_.y))))));
    diffuse.r = t0.x; diffuse.g = t0.y; diffuse.b = t0.z;
    diffuse = vec4f(diffuse.rgb * in.tint.rgb, diffuse.a);
    (*s).emissive = emit + glint;
    (*s).color = diffuse.rgb;
    (*s).alpha = diffuse.a;
    (*s).normal = normal;
}
fn own_plazaFieldstone(in: Corner, front: bool, s: ptr<function, Surface>) {
    var diffuse = vec4f((*s).color / max(in.tint.rgb, vec3f(1e-4)), (*s).alpha);
    var normal = (*s).normal;
    var emit = (*s).emissive;
    var glint = vec3f(0.0);
    let plaza = plaza_place(in.world, u32(bitcast<f32>(own_m.own_a)));
    let t0 = ((diffuse.rgb * .174) + vec3f(.638, .491, .349));
    diffuse.r = t0.x; diffuse.g = t0.y; diffuse.b = t0.z;
    diffuse = vec4f(diffuse.rgb * in.tint.rgb, diffuse.a);
    (*s).emissive = emit + glint;
    (*s).color = diffuse.rgb;
    (*s).alpha = diffuse.a;
    (*s).normal = normal;
}
fn own_plazaTile(in: Corner, front: bool, s: ptr<function, Surface>) {
    var diffuse = vec4f((*s).color / max(in.tint.rgb, vec3f(1e-4)), (*s).alpha);
    var normal = (*s).normal;
    var emit = (*s).emissive;
    var glint = vec3f(0.0);
    let plaza = plaza_place(in.world, u32(bitcast<f32>(own_m.own_a)));
    var p_: vec2f = (plaza.xz / .419);
    var e_: vec2f = abs((fract((p_ + .5)) - .5));
    var w_: vec2f = fwidth(p_);
    var s_: vec2f = (((1. - smoothstep(vec2f(.001), (w_ + .007), e_))) * ((1. - smoothstep(vec2f(.023), vec2f(.13), w_))));
    var k_: f32 = sin(dot(floor(p_), vec2f(13.7, 17.22)));
    var alt_: f32 = mod1((floor(p_.x) + floor(p_.y)), 4.);
    let t0 = diffuse.rgb * ((1. + (.053 * k_)) - (.254 * max(s_.x, s_.y)));
    diffuse.r = t0.x; diffuse.g = t0.y; diffuse.b = t0.z;
    diffuse = vec4f(diffuse.rgb * in.tint.rgb, diffuse.a);
    (*s).emissive = emit + glint;
    (*s).color = diffuse.rgb;
    (*s).alpha = diffuse.a;
    (*s).normal = normal;
}
fn own_plazaGreyTile(in: Corner, front: bool, s: ptr<function, Surface>) {
    var diffuse = vec4f((*s).color / max(in.tint.rgb, vec3f(1e-4)), (*s).alpha);
    var normal = (*s).normal;
    var emit = (*s).emissive;
    var glint = vec3f(0.0);
    let plaza = plaza_place(in.world, u32(bitcast<f32>(own_m.own_a)));
    var p_: vec2f = (plaza.xz / .419);
    var e_: vec2f = abs((fract((p_ + .5)) - .5));
    var w_: vec2f = fwidth(p_);
    var s_: vec2f = (((1. - smoothstep(vec2f(.001), (w_ + .007), e_))) * ((1. - smoothstep(vec2f(.023), vec2f(.13), w_))));
    var k_: f32 = sin(dot(floor(p_), vec2f(13.7, 17.22)));
    var alt_: f32 = mod1((floor(p_.x) + floor(p_.y)), 4.);
    let t0 = diffuse.rgb * ((1. + (.053 * k_)) - (.254 * max(s_.x, s_.y)));
    diffuse.r = t0.x; diffuse.g = t0.y; diffuse.b = t0.z;
    let t1 = diffuse.rgb * mix(vec3f(.846, 1.031, 1.), vec3f(1.07, .711, .587), vec3f(step(2.9, alt_)));
    diffuse.r = t1.x; diffuse.g = t1.y; diffuse.b = t1.z;
    diffuse = vec4f(diffuse.rgb * in.tint.rgb, diffuse.a);
    (*s).emissive = emit + glint;
    (*s).color = diffuse.rgb;
    (*s).alpha = diffuse.a;
    (*s).normal = normal;
}
fn own_courtBlock(in: Corner, front: bool, s: ptr<function, Surface>) {
    var diffuse = vec4f((*s).color / max(in.tint.rgb, vec3f(1e-4)), (*s).alpha);
    var normal = (*s).normal;
    var emit = (*s).emissive;
    var glint = vec3f(0.0);
    let plaza = plaza_place(in.world, u32(bitcast<f32>(own_m.own_a)));
    var n_: vec3f = abs(cross(dpdx(plaza), dpdy(plaza)));
    var u_: f32 = select(plaza.z, plaza.x, (n_.z > n_.x));
    var p_: vec2f = (vec2f(u_, (plaza.y - 5.667)) / vec2f(.391, .192));
    var w_: vec2f = fwidth(p_);
    var gap_: vec2f = abs((fract((p_ + .5)) - .5));
    var mortar_: vec2f = (((1. - smoothstep(vec2f(.005), (vec2f(.024, .043) + (w_ * .52)), gap_))) * ((1. - smoothstep(vec2f(.22), vec2f(.67), w_))));
    var lip_: f32 = fract((p_.x * 4.));
    var fluting_: f32 = min(1., (6. * min(lip_, (1. - lip_))));
    var relief_: f32 = (((1. - smoothstep(.024, .196, w_.x))) * (((.16 * ((fluting_ - 1.))) + (.078 * smoothstep(.64, .92, lip_)))));
    var a_: f32 = (sin(dot(floor(p_), vec2f(.7181, 5.733))) * .057);
    var grains_: f32 = fract((sin(dot(floor((p_ * vec2f(63., 33.))), vec2f(3.017, 1.641))) * 219.571));
    let t0 = diffuse.rgb * ((((.858 + a_) + relief_) - (.43 * max(mortar_.x, mortar_.y))) + ((.54 * ((grains_ - .5))) * ((1. - smoothstep(.012, .086, length(w_))))));
    diffuse.r = t0.x; diffuse.g = t0.y; diffuse.b = t0.z;
    diffuse = vec4f(diffuse.rgb * in.tint.rgb, diffuse.a);
    (*s).emissive = emit + glint;
    (*s).color = diffuse.rgb;
    (*s).alpha = diffuse.a;
    (*s).normal = normal;
}
fn own_courtTimber(in: Corner, front: bool, s: ptr<function, Surface>) {
    var diffuse = vec4f((*s).color / max(in.tint.rgb, vec3f(1e-4)), (*s).alpha);
    var normal = (*s).normal;
    var emit = (*s).emissive;
    var glint = vec3f(0.0);
    let plaza = plaza_place(in.world, u32(bitcast<f32>(own_m.own_a)));
    var n_: vec3f = abs(cross(dpdx(plaza), dpdy(plaza)));
    var p_: vec2f = select((select(plaza.xy, plaza.zy, (n_.x > n_.z))), plaza.xz, (n_.y > max(n_.z, n_.x)));
    var w_: vec2f = fwidth(p_);
    var lobe_: f32 = (sin(((p_.x * 4.827) + (1.88 * sin((7.91 * p_.y))))) * .008);
    var v_: f32 = ((p_.y + lobe_) + (.006 * sin(((p_.x * 16.327) + (p_.y * 2.319)))));
    var grain_: f32 = sin(((390. * v_) + (sin((937. * v_)) * 1.285)));
    var knots_: f32 = (sin(((v_ * 98.) + (p_.x * .636))) + sin(((p_.x * 2.38) + (37. * v_))));
    let t0 = diffuse.rgb * ((.934 + ((.051 * knots_) * ((1. - smoothstep(.022, .094, w_.y))))) + ((.053 * grain_) * ((1. - smoothstep(.002, .016, w_.y)))));
    diffuse.r = t0.x; diffuse.g = t0.y; diffuse.b = t0.z;
    diffuse = vec4f(diffuse.rgb * in.tint.rgb, diffuse.a);
    (*s).emissive = emit + glint;
    (*s).color = diffuse.rgb;
    (*s).alpha = diffuse.a;
    (*s).normal = normal;
}
fn own_courtMosaic(in: Corner, front: bool, s: ptr<function, Surface>) {
    var diffuse = vec4f((*s).color / max(in.tint.rgb, vec3f(1e-4)), (*s).alpha);
    var normal = (*s).normal;
    var emit = (*s).emissive;
    var glint = vec3f(0.0);
    let plaza = plaza_place(in.world, u32(bitcast<f32>(own_m.own_a)));
    var p_: vec2f = (((plaza.zy - vec2f(89.087, 5.174))) * 52.);
    var gap_: vec2f = abs((fract((p_ + .5)) - .5));
    var w_: vec2f = fwidth(p_);
    var light_: f32 = fract((sin(dot(floor(p_), vec2f(12.621, 9.114))) * 1836.42));
    var c_: vec3f = select(select(select(vec3f(.933, .902, .774), vec3f(.586, .338, .146), (light_ < .72)), vec3f(.219, .173, .359), (light_ < .44)), vec3f(.142, .079, .053), (light_ < .27));
    var f_: vec2f = smoothstep(vec2f(.03), (vec2f(.084) + (.34 * w_)), gap_);
    c_ = mix(vec3f(.861, .798, .714), c_, vec3f((f_.x * f_.y)));
    let t0 = mix(vec3f(.518, .414, .333), c_, vec3f((1. - smoothstep(.45, 1.23, max(w_.x, w_.y)))));
    diffuse.r = t0.x; diffuse.g = t0.y; diffuse.b = t0.z;
    diffuse = vec4f(diffuse.rgb * in.tint.rgb, diffuse.a);
    (*s).emissive = emit + glint;
    (*s).color = diffuse.rgb;
    (*s).alpha = diffuse.a;
    (*s).normal = normal;
}
fn own_courtPaint(in: Corner, front: bool, s: ptr<function, Surface>) {
    var diffuse = vec4f((*s).color / max(in.tint.rgb, vec3f(1e-4)), (*s).alpha);
    var normal = (*s).normal;
    var emit = (*s).emissive;
    var glint = vec3f(0.0);
    let plaza = plaza_place(in.world, u32(bitcast<f32>(own_m.own_a)));
    var n_: vec3f = abs(cross(dpdx(plaza), dpdy(plaza)));
    var p_: vec2f = (vec2f(select(plaza.z, plaza.x, (n_.z > n_.x)), plaza.y) / vec2f(.383, .183));
    p_.x += (mod1(floor(p_.y), 2.) * .5);
    var w_: vec2f = fwidth(p_);
    var g_: vec2f = abs((fract((p_ + .5)) - .5));
    var grout_: vec2f = (((1. - smoothstep(vec2f(.003), (vec2f(.032, .053) + (.5 * w_)), g_))) * ((1. - smoothstep(vec2f(.16), vec2f(.643), w_))));
    var mark_: f32 = sin(dot(floor(p_), vec2f(5.423, 11.29)));
    let t0 = diffuse.rgb * ((.856 + (.045 * mark_)) - (.276 * max(grout_.x, grout_.y)));
    diffuse.r = t0.x; diffuse.g = t0.y; diffuse.b = t0.z;
    diffuse = vec4f(diffuse.rgb * in.tint.rgb, diffuse.a);
    (*s).emissive = emit + glint;
    (*s).color = diffuse.rgb;
    (*s).alpha = diffuse.a;
    (*s).normal = normal;
}
fn own_westBoards(in: Corner, front: bool, s: ptr<function, Surface>) {
    var diffuse = vec4f((*s).color / max(in.tint.rgb, vec3f(1e-4)), (*s).alpha);
    var normal = (*s).normal;
    var emit = (*s).emissive;
    var glint = vec3f(0.0);
    let plaza = plaza_place(in.world, u32(bitcast<f32>(own_m.own_a)));
    var k_: f32 = fract((plaza.y / .143));
    var w_: f32 = fwidth((plaza.y / .143));
    var occlusion_: f32 = (((1. - smoothstep(.09, (.157 + w_), k_))) + (.24 * smoothstep(.85, 1., k_)));
    let t0 = diffuse.rgb * (vec3f(.696, .756, .769) * ((.96 - ((.315 * occlusion_) * ((1. - smoothstep(.39, 1.05, w_)))))));
    diffuse.r = t0.x; diffuse.g = t0.y; diffuse.b = t0.z;
    diffuse = vec4f(diffuse.rgb * in.tint.rgb, diffuse.a);
    (*s).emissive = emit + glint;
    (*s).color = diffuse.rgb;
    (*s).alpha = diffuse.a;
    (*s).normal = normal;
}
fn own_westBroom(in: Corner, front: bool, s: ptr<function, Surface>) {
    var diffuse = vec4f((*s).color / max(in.tint.rgb, vec3f(1e-4)), (*s).alpha);
    var normal = (*s).normal;
    var emit = (*s).emissive;
    var glint = vec3f(0.0);
    let plaza = plaza_place(in.world, u32(bitcast<f32>(own_m.own_a)));
    var p_: vec2f = plaza.xz;
    var u_: vec2f = floor((169. * p_));
    var a_: f32 = fract((sin(dot(u_, vec2f(21.613, 3.782))) * 1957.9));
    var b_: f32 = sin(((3.63 * p_.x) + sin(((2.52 * p_.y) + sin((p_.x * 1.177))))));
    var c_: f32 = sin(((89.43 * p_.y) + sin((p_.x * 2.43))));
    var w_: f32 = length(fwidth(p_));
    var seam_: f32 = smoothstep(.16, 1., abs(((.45 * p_.y) - .86)));
    let t0 = diffuse.rgb * (((.834 + (.068 * b_)) - (.063 * seam_)) + ((((.352 * ((a_ - .5))) + (.026 * c_))) * ((1. - smoothstep(.006, .039, w_)))));
    diffuse.r = t0.x; diffuse.g = t0.y; diffuse.b = t0.z;
    diffuse = vec4f(diffuse.rgb * in.tint.rgb, diffuse.a);
    (*s).emissive = emit + glint;
    (*s).color = diffuse.rgb;
    (*s).alpha = diffuse.a;
    (*s).normal = normal;
}
fn own_westCeramic(in: Corner, front: bool, s: ptr<function, Surface>) {
    var diffuse = vec4f((*s).color / max(in.tint.rgb, vec3f(1e-4)), (*s).alpha);
    var normal = (*s).normal;
    var emit = (*s).emissive;
    var glint = vec3f(0.0);
    let plaza = plaza_place(in.world, u32(bitcast<f32>(own_m.own_a)));
    var p_: vec2f = (plaza.xz / .423);
    var w_: vec2f = fwidth(p_);
    var e_: vec2f = abs((fract((p_ + .5)) - .5));
    var line_: vec2f = (((1. - smoothstep(vec2f(.002), (w_ + .006), e_))) * ((1. - smoothstep(vec2f(.016), vec2f(.1), w_))));
    var t_: vec2f = floor(p_);
    var k_: f32 = mod1(((2. * t_.x) + t_.y), 19.);
    var d_: f32 = sin(((t_.x * 7.11) + (t_.y * 24.023)));
    var motif_: vec3f = mix(vec3f(.33, .428, .086), vec3f(.486, .193, .301), vec3f(step(d_, 0.)));
    if (((plaza.x > 78.2) && (plaza.x < 84.95)) && (k_ <= 1.)) {
        let t0 = motif_;
        diffuse.r = t0.x; diffuse.g = t0.y; diffuse.b = t0.z;
    }
    let t1 = diffuse.rgb * ((1. + (.057 * d_)) - (.37 * max(line_.x, line_.y)));
    diffuse.r = t1.x; diffuse.g = t1.y; diffuse.b = t1.z;
    diffuse = vec4f(diffuse.rgb * in.tint.rgb, diffuse.a);
    (*s).emissive = emit + glint;
    (*s).color = diffuse.rgb;
    (*s).alpha = diffuse.a;
    (*s).normal = normal;
}
fn own_westDamask(in: Corner, front: bool, s: ptr<function, Surface>) {
    var diffuse = vec4f((*s).color / max(in.tint.rgb, vec3f(1e-4)), (*s).alpha);
    var normal = (*s).normal;
    var emit = (*s).emissive;
    var glint = vec3f(0.0);
    let plaza = plaza_place(in.world, u32(bitcast<f32>(own_m.own_a)));
    var p_: vec2f = (plaza.zy * vec2f(4.84, 4.91));
    var d_: vec2f = abs((fract((p_ + .5)) - .5));
    var v_: vec2f = abs((d_ - .5));
    var q_: vec2f = select(v_, d_, (dot(d_, d_) < dot(v_, v_)));
    var stem_: f32 = abs(((q_.x - .028) - (.087 * sin((16. * q_.y)))));
    var leaf_: f32 = abs((length((((q_ - vec2f(.081, .172))) * vec2f(1.23, 1.737))) - .08));
    var curl_: f32 = abs((length((q_ - vec2f(.175, .07))) - .062));
    var w_: f32 = length(fwidth(p_));
    var vine_: f32 = (1. - smoothstep(.009, (.027 + (w_ * .221)), min(stem_, min(leaf_, curl_))));
    let t0 = diffuse.rgb * (vec3f(.76, .85, .96) * ((.683 + ((.894 * vine_) * ((1. - smoothstep(.081, .61, w_)))))));
    diffuse.r = t0.x; diffuse.g = t0.y; diffuse.b = t0.z;
    diffuse = vec4f(diffuse.rgb * in.tint.rgb, diffuse.a);
    (*s).emissive = emit + glint;
    (*s).color = diffuse.rgb;
    (*s).alpha = diffuse.a;
    (*s).normal = normal;
}
fn own_westTile(in: Corner, front: bool, s: ptr<function, Surface>) {
    var diffuse = vec4f((*s).color / max(in.tint.rgb, vec3f(1e-4)), (*s).alpha);
    var normal = (*s).normal;
    var emit = (*s).emissive;
    var glint = vec3f(0.0);
    let plaza = plaza_place(in.world, u32(bitcast<f32>(own_m.own_a)));
    var p_: vec2f = (plaza.xy / vec2f(.217, .094));
    p_.x += (.5 * mod1(floor(p_.y), 2.));
    var gr_: vec2f = abs((fract((p_ + .5)) - .5));
    var w_: vec2f = fwidth(p_);
    var k_: f32 = sin(dot(floor(p_), vec2f(4.246, 13.725)));
    var seam_: f32 = max((1. - smoothstep(.003, (.013 + w_.x), gr_.x)), (1. - smoothstep(.022, (.047 + w_.y), gr_.y)));
    let t0 = diffuse.rgb * ((1. + (.064 * k_)) - ((.34 * seam_) * ((1. - smoothstep(.21, .74, length(w_))))));
    diffuse.r = t0.x; diffuse.g = t0.y; diffuse.b = t0.z;
    diffuse = vec4f(diffuse.rgb * in.tint.rgb, diffuse.a);
    (*s).emissive = emit + glint;
    (*s).color = diffuse.rgb;
    (*s).alpha = diffuse.a;
    (*s).normal = normal;
}
fn own_westLeaves(in: Corner, front: bool, s: ptr<function, Surface>) {
    var diffuse = vec4f((*s).color / max(in.tint.rgb, vec3f(1e-4)), (*s).alpha);
    var normal = (*s).normal;
    var emit = (*s).emissive;
    var glint = vec3f(0.0);
    let plaza = plaza_place(in.world, u32(bitcast<f32>(own_m.own_a)));
    var v_: f32 = sin(dot(plaza.xyz, vec3f(24., 32., 19.)));
    var c_: f32 = smoothstep(3.671, 4.694, plaza.y);
    let t0 = diffuse.rgb * ((.785 + (.634 * c_)) + (.15 * v_));
    diffuse.r = t0.x; diffuse.g = t0.y; diffuse.b = t0.z;
    diffuse = vec4f(diffuse.rgb * in.tint.rgb, diffuse.a);
    (*s).emissive = emit + glint;
    (*s).color = diffuse.rgb;
    (*s).alpha = diffuse.a;
    (*s).normal = normal;
}
fn own_phoSheet(in: Corner, front: bool, s: ptr<function, Surface>) {
    var diffuse = vec4f((*s).color / max(in.tint.rgb, vec3f(1e-4)), (*s).alpha);
    var normal = (*s).normal;
    var emit = (*s).emissive;
    var glint = vec3f(0.0);
    let plaza = plaza_place(in.world, u32(bitcast<f32>(own_m.own_a)));
    var p_: vec2f = (plaza.xy / .089);
    p_.x += (.5 * mod1(floor(p_.y), 2.));
    var f_: vec2f = (fract(p_) - .5);
    var r_: f32 = length(f_);
    var w_: f32 = max(.001, length(fwidth(p_)));
    var hole_: f32 = (1. - smoothstep((.246 - (w_ * .33)), (.281 + (w_ * .33)), r_));
    var lip_: f32 = (1. - smoothstep(.018, (.054 + (w_ * .32)), abs((.318 - r_))));
    let t0 = mix(vec3f(.015, .014, .021), mix((vec3f(.018, .018, .029) + ((lip_ * f_.y) * .097)), vec3f(.0026, .0028, .0043), vec3f(hole_)), vec3f((1. - smoothstep(.25, .97, w_))));
    diffuse.r = t0.x; diffuse.g = t0.y; diffuse.b = t0.z;
    diffuse = vec4f(diffuse.rgb * in.tint.rgb, diffuse.a);
    (*s).emissive = emit + glint;
    (*s).color = diffuse.rgb;
    (*s).alpha = diffuse.a;
    (*s).normal = normal;
}
fn own_phoSilk(in: Corner, front: bool, s: ptr<function, Surface>) {
    var diffuse = vec4f((*s).color / max(in.tint.rgb, vec3f(1e-4)), (*s).alpha);
    var normal = (*s).normal;
    var emit = (*s).emissive;
    var glint = vec3f(0.0);
    let plaza = plaza_place(in.world, u32(bitcast<f32>(own_m.own_a)));
    var f_: vec2f = (own_in.uv * vec2f(108., 31.));
    f_.x += (.091 * sin((f_.y * 2.)));
    var edge_: f32 = abs((fract(f_.x) - .5));
    var aa_: f32 = fwidth(f_.x);
    var hole_: f32 = smoothstep(.224, (.321 + (aa_ * .33)), edge_);
    var grain_: f32 = fract((sin(dot(floor(f_), vec2f(2.994, 58.881))) * 304.721));
    var painted_: f32 = ((.73 + (.45 * grain_)) - (hole_ * .54));
    let t0 = diffuse.rgb * mix(painted_, .86, smoothstep(.4, 1.22, aa_));
    diffuse.r = t0.x; diffuse.g = t0.y; diffuse.b = t0.z;
    emit += (vec3f(1., .465, .083) * mix((.14 + (1.91 * hole_)), .739, smoothstep(.31, 1.09, aa_)));
    diffuse = vec4f(diffuse.rgb * in.tint.rgb, diffuse.a);
    (*s).emissive = emit + glint;
    (*s).color = diffuse.rgb;
    (*s).alpha = diffuse.a;
    (*s).normal = normal;
}
fn own_phoCork(in: Corner, front: bool, s: ptr<function, Surface>) {
    var diffuse = vec4f((*s).color / max(in.tint.rgb, vec3f(1e-4)), (*s).alpha);
    var normal = (*s).normal;
    var emit = (*s).emissive;
    var glint = vec3f(0.0);
    let plaza = plaza_place(in.world, u32(bitcast<f32>(own_m.own_a)));
    var d_: vec2f = (plaza.xy / .080);
    var m_: f32 = abs((fract((d_.x + (d_.y * .452))) - .5));
    var n_: f32 = abs((fract((d_.x - (d_.y * .452))) - .5));
    let t0 = diffuse.rgb * (1. - ((.507 * smoothstep(.343, .478, max(m_, n_))) * ((1. - smoothstep(.18, .58, fwidth(d_.x))))));
    diffuse.r = t0.x; diffuse.g = t0.y; diffuse.b = t0.z;
    diffuse = vec4f(diffuse.rgb * in.tint.rgb, diffuse.a);
    (*s).emissive = emit + glint;
    (*s).color = diffuse.rgb;
    (*s).alpha = diffuse.a;
    (*s).normal = normal;
}
fn own_phoLaminate(in: Corner, front: bool, s: ptr<function, Surface>) {
    var diffuse = vec4f((*s).color / max(in.tint.rgb, vec3f(1e-4)), (*s).alpha);
    var normal = (*s).normal;
    var emit = (*s).emissive;
    var glint = vec3f(0.0);
    let plaza = plaza_place(in.world, u32(bitcast<f32>(own_m.own_a)));
    var p_: vec2f = (plaza.xz / vec2f(.152, 1.146));
    p_.y += (.312 * mod1(floor(p_.x), 3.));
    var w_: vec2f = fwidth(p_);
    var gap_: vec2f = abs((fract((p_ + .5)) - .5));
    var seams_: f32 = max((1. - smoothstep(.003, (.014 + w_.x), gap_.x)), (1. - smoothstep(.001, (.003 + w_.y), gap_.y)));
    var grain_: f32 = (sin((((p_.x * 46.) + (.99 * sin((p_.y * 7.527)))) + (.3 * cos((p_.y * 11.))))) * .062);
    let t0 = diffuse.rgb * (((1. + (.13 * sin((floor(p_.x) * 35.547)))) + (grain_ * ((1. - smoothstep(.038, .16, w_.x))))) - (.21 * seams_));
    diffuse.r = t0.x; diffuse.g = t0.y; diffuse.b = t0.z;
    diffuse = vec4f(diffuse.rgb * in.tint.rgb, diffuse.a);
    (*s).emissive = emit + glint;
    (*s).color = diffuse.rgb;
    (*s).alpha = diffuse.a;
    (*s).normal = normal;
}
fn own_phoSlabs(in: Corner, front: bool, s: ptr<function, Surface>) {
    var diffuse = vec4f((*s).color / max(in.tint.rgb, vec3f(1e-4)), (*s).alpha);
    var normal = (*s).normal;
    var emit = (*s).emissive;
    var glint = vec3f(0.0);
    let plaza = plaza_place(in.world, u32(bitcast<f32>(own_m.own_a)));
    var p_: vec2f = (plaza.xz / 1.515);
    var e_: vec2f = abs((fract((p_ + .5)) - .5));
    var w_: vec2f = fwidth(p_);
    var j_: vec2f = (1. - smoothstep(vec2f(.002), (vec2f(.006) + w_), e_));
    var speckle_: f32 = fract((sin(dot(floor((plaza.xz * 322.)), vec2f(.469, .928))) * 1892.27));
    let t0 = diffuse.rgb * (((1. + (.181 * ((speckle_ - .5)))) + (.046 * sin(dot(floor(p_), vec2f(.33, 772.1))))) - (.435 * max(j_.x, j_.y)));
    diffuse.r = t0.x; diffuse.g = t0.y; diffuse.b = t0.z;
    diffuse = vec4f(diffuse.rgb * in.tint.rgb, diffuse.a);
    (*s).emissive = emit + glint;
    (*s).color = diffuse.rgb;
    (*s).alpha = diffuse.a;
    (*s).normal = normal;
}
fn own_phoFilm(in: Corner, front: bool, s: ptr<function, Surface>) {
    var diffuse = vec4f((*s).color / max(in.tint.rgb, vec3f(1e-4)), (*s).alpha);
    var normal = (*s).normal;
    var emit = (*s).emissive;
    var glint = vec3f(0.0);
    let plaza = plaza_place(in.world, u32(bitcast<f32>(own_m.own_a)));
    var p_: vec2f = (plaza.xy / .386);
    var shade_: f32 = step(fract(p_.x), fract(p_.y));
    var grain_: f32 = fract((sin(dot(floor((plaza.xy * 365.)), vec2f(.818, 27.5))) * 482.34));
    let t0 = diffuse.rgb * (((.947 + (.106 * shade_)) + (.15 * ((grain_ - .5)))) + (.068 * sin(dot(floor(p_), vec2f(1.72, 6.35)))));
    diffuse.r = t0.x; diffuse.g = t0.y; diffuse.b = t0.z;
    diffuse = vec4f(diffuse.rgb * in.tint.rgb, diffuse.a);
    (*s).emissive = emit + glint;
    (*s).color = diffuse.rgb;
    (*s).alpha = diffuse.a;
    (*s).normal = normal;
}
fn own_walkerCloth(in: Corner, front: bool, s: ptr<function, Surface>) {
    var diffuse = vec4f((*s).color / max(in.tint.rgb, vec3f(1e-4)), (*s).alpha);
    var normal = (*s).normal;
    var emit = (*s).emissive;
    var glint = vec3f(0.0);
    var folds_: f32 = dot(vec3f(.2126, .7152, .0722), diffuse.rgb);
    var cloth_: vec3f = (own_values[own_m.own_a + 0u].xyz * clamp((folds_ * 12.25), 0., 2.76));
    let t0 = mix(diffuse.rgb, cloth_, vec3f((clamp((in.extra.x / 255.0), 0., 1.) * .936)));
    diffuse.r = t0.x; diffuse.g = t0.y; diffuse.b = t0.z;
    diffuse = vec4f(diffuse.rgb * in.tint.rgb, diffuse.a);
    (*s).emissive = emit + glint;
    (*s).color = diffuse.rgb;
    (*s).alpha = diffuse.a;
    (*s).normal = normal;
}
fn own_walkerHair(in: Corner, front: bool, s: ptr<function, Surface>) {
    var diffuse = vec4f((*s).color / max(in.tint.rgb, vec3f(1e-4)), (*s).alpha);
    var normal = (*s).normal;
    var emit = (*s).emissive;
    var glint = vec3f(0.0);
    if (own_in.uv.y < (2.0 / 3.0)) {
        var lightness_: f32 = dot(vec3f(.2126, .7152, .0722), diffuse.rgb);
        var strand_: f32 = sqrt(max((lightness_ / own_values[own_m.own_a + 0u].w), 0.0));
        let t0 = (own_values[own_m.own_a + 0u].xyz * clamp(strand_, .12, 2.3));
        diffuse.r = t0.x; diffuse.g = t0.y; diffuse.b = t0.z;
    }
    diffuse = vec4f(diffuse.rgb * in.tint.rgb, diffuse.a);
    (*s).emissive = emit + glint;
    (*s).color = diffuse.rgb;
    (*s).alpha = diffuse.a;
    (*s).normal = normal;
    if own_m.own_b != 0u && in.uv.y < 0.6666 { (*s).normal = normalize(in.normal); }
}
fn s95_stripes(x_in: f32, width_in: f32) -> f32 {
    var x_ = x_in; var width_ = width_in;
    var edge_: f32 = abs((fract((x_ + .5)) - .5));
    var aa_: f32 = clamp((fwidth(x_) * .58), .009, .28);
    return (1. - smoothstep((width_ - aa_), (width_ + aa_), edge_));
}
fn s95_printSample(fine_in: f32, pixels_in: f32, mean_in: f32) -> f32 {
    var fine_ = fine_in; var pixels_ = pixels_in; var mean_ = mean_in;
    return mix(fine_, mean_, smoothstep(.34, 1., pixels_));
}
fn s95_weave(p_in: vec3f) -> f32 {
    var p_ = p_in;
    var a_: vec2f = vec2f((p_.x + (.42 * p_.z)), (p_.y - .322));
    if (own_values[own_m.own_a + 0u].w == 1.) {
        return s95_printSample(s95_stripes((a_.y * 12.), .20), (fwidth(a_.y) * 12.), .4);
    }
    if (own_values[own_m.own_a + 0u].w == 2.) {
        var h_: f32 = abs(a_.y);
        var edge_: f32 = clamp((fwidth(a_.y) * .5), .002, .012);
        return max((1. - smoothstep((.03 - edge_), (.03 + edge_), h_)), (1. - smoothstep((.004 - edge_), (.004 + edge_), abs((h_ - .044)))));
    }
    if (own_values[own_m.own_a + 0u].w == 3.) {
        var q_: vec2f = (a_ * 10.5);
        var block_: f32 = (.42 * ((s95_stripes(q_.x, .21) + s95_stripes(q_.y, .21))));
        var line_: f32 = (.92 * max(s95_stripes((q_.x + .5), .032), s95_stripes((q_.y + .5), .032)));
        return s95_printSample(max(block_, line_), length(fwidth(q_)), .44);
    }
    if (own_values[own_m.own_a + 0u].w == 4.) {
        var q_: vec2f = vec2f((a_.x * 9.), (a_.y * 7.3));
        var d_: vec2f = vec2f((q_.x + q_.y), (q_.x - q_.y));
        var argyle_: f32 = (s95_stripes((d_.x * .5), .25) * s95_stripes((d_.y * .5), .25));
        var line_: f32 = (.56 * max(s95_stripes((d_.x + .5), .021), s95_stripes((d_.y + .5), .021)));
        return s95_printSample(max(argyle_, line_), length(fwidth(q_)), .29);
    }
    if (own_values[own_m.own_a + 0u].w == 5.) {
        var q_: vec2f = (a_ * 18.);
        var footprint_: f32 = length(fwidth(q_));
        q_.x += (.5 * mod1(floor(q_.y), 2.));
        var spot_: f32 = (1. - smoothstep(.121, .198, length((fract(q_) - .5))));
        return s95_printSample(spot_, footprint_, .08);
    }
    if (own_values[own_m.own_a + 0u].w == 6.) {
        return smoothstep(.039, .043, (a_.y - (.21 * a_.x)));
    }
    if (own_values[own_m.own_a + 0u].w == 7.) {
        return (1. - smoothstep(.035, .48, p_.y));
    }
    return s95_printSample(s95_stripes((a_.x * 36.), .068), (fwidth(a_.x) * 36.), .136);
}
fn own_outfit(in: Corner, front: bool, s: ptr<function, Surface>) {
    var diffuse = vec4f((*s).color / max(in.tint.rgb, vec3f(1e-4)), (*s).alpha);
    var normal = (*s).normal;
    var emit = (*s).emissive;
    var glint = vec3f(0.0);
    var tint_: vec3f = vec3f(0.);
    var mask_: f32 = 1.;
    var contrast_: f32 = 1.;
    if ((in.extra.x / 255.0) > .05) {
        tint_ = own_values[own_m.own_a + 0u].xyz;
        mask_ = (in.extra.x / 255.0);
        contrast_ = own_values[own_m.own_a + 3u].xyz.x;
    } else {
        if ((own_in.uv.y < .5) && (own_in.uv.x > .5)) {
            tint_ = own_values[own_m.own_a + 2u].xyz;
            contrast_ = own_values[own_m.own_a + 3u].xyz.z;
        } else {
            if ((own_in.uv.y > .5) && (own_in.uv.x < .75)) {
                tint_ = own_values[own_m.own_a + 1u].xyz;
                contrast_ = own_values[own_m.own_a + 3u].xyz.y;
            }
        }
    }
    if ((tint_.r > 0.) || (((own_values[own_m.own_a + 0u].w > 0.) && ((in.extra.x / 255.0) > .05)))) {
        var lightness_: f32 = dot(diffuse.rgb, vec3f(.2126, .7152, .0722));
        var fold_: f32 = clamp((lightness_ * contrast_), .04, 2.1);
        if (own_in.uv.y < .5) {
            fold_ = sqrt(fold_);
        }
        var base_: vec3f = select(diffuse.rgb, (tint_ * fold_), (tint_.r > 0.));
        if ((own_values[own_m.own_a + 0u].w > 0.) && ((in.extra.x / 255.0) > .05)) {
            base_ = mix(base_, (own_values[own_m.own_a + 4u].xyz * fold_), vec3f(s95_weave(own_in.place)));
        }
        let t0 = mix(diffuse.rgb, base_, vec3f((mask_ * .975)));
        diffuse.r = t0.x; diffuse.g = t0.y; diffuse.b = t0.z;
    }
    diffuse = vec4f(diffuse.rgb * in.tint.rgb, diffuse.a);
    (*s).emissive = emit + glint;
    (*s).color = diffuse.rgb;
    (*s).alpha = diffuse.a;
    (*s).normal = normal;
}
fn own_details(in: Corner, front: bool, s: ptr<function, Surface>) {
    var diffuse = vec4f((*s).color / max(in.tint.rgb, vec3f(1e-4)), (*s).alpha);
    var normal = (*s).normal;
    var emit = (*s).emissive;
    var glint = vec3f(0.0);
    var level_: f32 = dot(diffuse.rgb, vec3f(.2126, .7152, .0722));
    if (in.extra.x < .5) {
        var coverage_: f32 = 0.;
        var p_: vec3f = own_in.place;
        if (own_values[own_m.own_a + 0u].w == 1.) {
            coverage_ = (1. - smoothstep(own_values[own_m.own_a + 1u].w, .824, (p_.y + (.013 * sin((216. * p_.x))))));
        }
        if (own_values[own_m.own_a + 0u].w == 2.) {
            coverage_ = smoothstep((-.004), .004, p_.x);
        }
        if (own_values[own_m.own_a + 0u].w == 3.) {
            var arc_: f32 = atan2(p_.x, (p_.z + .012));
            var strand_: f32 = sin((((9. * arc_) + (5.7 * p_.y)) + (.12 * sin((121. * arc_)))));
            coverage_ = smoothstep(.38, .82, strand_);
        }
        if (own_values[own_m.own_a + 0u].w == 4.) {
            coverage_ = smoothstep(.735, .858, (p_.y + (.016 * sin((p_.x * 387.)))));
        }
        let t0 = (mix(own_values[own_m.own_a + 0u].xyz, own_values[own_m.own_a + 1u].xyz, vec3f(coverage_)) * clamp((level_ * 3.1), .1, 2.45));
        diffuse.r = t0.x; diffuse.g = t0.y; diffuse.b = t0.z;
    } else {
        if (in.extra.x < 1.5) {
            var uv_: vec2f = ((own_in.uv * 4.) - 2.);
            var p_: vec2f = (((uv_ - (select(vec2f(.294, .700), vec2f(.705, .298), (uv_.x > uv_.y))))) / .116);
            var radius_: f32 = length(p_);
            var iris_: vec3f = ((select(own_values[own_m.own_a + 2u].xyz, own_values[own_m.own_a + 3u].xyz, (own_in.place.x < 0.))) * clamp((level_ * 3.5), .24, 1.2));
            iris_ = mix(vec3f(.004, .003, .005), iris_, vec3f(smoothstep(.36, .45, radius_)));
            iris_ *= (1. - (.78 * smoothstep(.77, .97, radius_)));
            var white_: vec3f = diffuse.rgb;
            let t1 = mix(iris_, white_, vec3f(smoothstep(.99, 1.09, radius_)));
            diffuse.r = t1.x; diffuse.g = t1.y; diffuse.b = t1.z;
            let t2 = diffuse.rgb * (.51 + (.48 * smoothstep((-.66), .6, p_.y)));
            diffuse.r = t2.x; diffuse.g = t2.y; diffuse.b = t2.z;
            let t3 = diffuse.rgb + (1.12 * ((1. - smoothstep(.075, .19, length((p_ - vec2f((-.31), (-.37))))))));
            diffuse.r = t3.x; diffuse.g = t3.y; diffuse.b = t3.z;
        } else {
            if (in.extra.x < 2.5) {
                var brow_: vec3f = (mix(vec3f(.038, .02, .016), (own_values[own_m.own_a + 0u].xyz * .55), vec3f(.63)) * clamp((level_ * 3.), .45, 1.45));
                let t4 = mix((own_values[own_m.own_a + 5u].xyz * .64), brow_, vec3f((.56 + (.44 * diffuse.a))));
                diffuse.r = t4.x; diffuse.g = t4.y; diffuse.b = t4.z;
            } else {
                if (in.extra.x < 3.5) {
                    diffuse = vec4f(own_values[own_m.own_a + 4u].xyz, 1.);
                } else {
                    if (in.extra.x < 4.5) {
                        var y_: f32 = ((own_in.place.y - own_values[own_m.own_a + 3u].w) + .025);
                        var sheen_: f32 = (.5 + (.5 * smoothstep((-.017), .014, y_)));
                        var glint_: f32 = (1. - smoothstep(.0005, .01, abs(((own_in.place.x + (.72 * y_)) - .011))));
                        diffuse = vec4f(((vec3f(.014, .033, .057) * sheen_) + (.055 * glint_)), 1.);
                    } else {
                        if (in.extra.x < 5.5) {
                            var p_: vec3f = own_in.place;
                            var angle_: f32 = atan2(p_.x, p_.z);
                            var h_: f32 = ((p_.y - own_values[own_m.own_a + 3u].w) - (.013 * cos(angle_)));
                            var seam_: f32 = 0.;
                            if (own_values[own_m.own_a + 2u].w == 3.) {
                                seam_ = ((.33 * smoothstep(.25, .97, cos((angle_ * 78.)))) + (.37 * ((1. - smoothstep(.001, .003, abs((h_ - .035)))))));
                            } else {
                                if (own_values[own_m.own_a + 2u].w == 4.) {
                                    seam_ = (.37 * ((1. - smoothstep(.001, .003, abs((h_ - .019))))));
                                } else {
                                    if (own_values[own_m.own_a + 2u].w < 3.) {
                                        seam_ = (.48 * ((1. - smoothstep(.001, .005, abs((h_ - .006))))));
                                        seam_ += ((.32 * smoothstep(.998, 1., cos((6. * angle_)))) * smoothstep(.006, .013, h_));
                                    }
                                }
                            }
                            diffuse = vec4f((own_values[own_m.own_a + 6u].xyz * ((1. - seam_))), 1.);
                        } else {
                            if (in.extra.x < 6.5) {
                                diffuse = vec4f(.014, .016, .023, 1.);
                            } else {
                                diffuse = vec4f(own_values[own_m.own_a + 7u].xyz, 1.);
                            }
                        }
                    }
                }
            }
        }
    }
    diffuse = vec4f(diffuse.rgb * in.tint.rgb, diffuse.a);
    (*s).emissive = emit + glint;
    (*s).color = diffuse.rgb;
    (*s).alpha = diffuse.a;
    (*s).normal = normal;
    let part = in.extra.x;
    if part < 0.5 { (*s).normal = own_curl(in); }
    if part > 6.5 || (part > 2.5 && part < 4.5) { (*s).roughness = 0.27; }
}
fn s97_grain(p_in: vec2f) -> f32 {
    var p_ = p_in;
    var a_: vec3f = fract((p_.xyx * vec3f(.1031, .1030, .0973)));
    a_ += dot(a_, (a_.yzx + 33.33));
    return fract((((a_.x + a_.y)) * a_.z));
}
fn s97_segment(p_in: vec2f, a_in: vec2f, b_in: vec2f) -> f32 {
    var p_ = p_in; var a_ = a_in; var b_ = b_in;
    var e_: vec2f = (b_ - a_);
    return length(((p_ - a_) - (e_ * clamp((dot((p_ - a_), e_) / dot(e_, e_)), 0., 1.))));
}
fn s97_star(p_in: vec2f) -> f32 {
    var p_ = p_in;
    var angle_: f32 = atan2(p_.x, (-p_.y));
    var radius_: f32 = (.48 + (.52 * pow((.5 + (.5 * cos((angle_ * 5.)))), 2.)));
    return (length(p_) - radius_);
}
fn s97_mark(f_in: vec2f) -> f32 {
    var f_ = f_in;
    var p_: vec2f = (f_ - vec2f((-22.), (-20.)));
    if (own_values[own_m.own_a + 3u].w == 1.) {
        return min((s97_star((p_ / 3.)) * 3.), min((s97_star((((p_ + vec2f(3.8, 3.))) / 1.8)) * 1.8), (s97_star((((p_ - vec2f(3.4, 2.5))) / 1.55)) * 1.55)));
    }
    if (own_values[own_m.own_a + 3u].w == 2.) {
        p_.x = abs(p_.x);
        return min((length((p_ - vec2f(1.25, (-1.)))) - 1.72), max(((p_.y - 3.) + (p_.x * 1.12)), ((-p_.y) - .58)));
    }
    if (own_values[own_m.own_a + 3u].w == 3.) {
        p_.x += (.32 * p_.y);
        return min(max((abs((p_.x + .9)) - .8), (abs((p_.y + 2.4)) - 3.)), max((abs((p_.x - .88)) - 1.), (abs((p_.y - 1.9)) - 2.5)));
    }
    if (own_values[own_m.own_a + 3u].w == 4.) {
        p_ = vec2f((abs(f_.x) - 22.), (f_.y + 18.));
        return max((abs(p_.x) - 6.5), (abs((abs((p_.y + (p_.x * .40))) - 1.65)) - .99));
    }
    if (own_values[own_m.own_a + 3u].w == 5.) {
        var k_: vec2f = (f_ - vec2f(24., (-22.)));
        var d_: f32 = min(s97_segment(k_, vec2f((-7.), (-1.)), vec2f(2., (-1.))), s97_segment(k_, vec2f(2., (-1.)), vec2f(7., (-6.))));
        d_ = min(d_, s97_segment(k_, vec2f((-1.), 1.), vec2f(3., 1.)));
        d_ = min(d_, s97_segment(k_, vec2f(3., 1.), vec2f(8., (-4.))));
        return min((d_ - .38), min((length((k_ - vec2f((-7.), (-1.)))) - .99), (length((k_ - vec2f((-1.), 1.))) - .74)));
    }
    return max((length(p_) - 3.), (2.72 - length((p_ - vec2f(1.28, (-.79))))));
}
fn s97_crease(p_in: vec2f) -> f32 {
    var p_ = p_in;
    if (own_values[own_m.own_a + 4u].w == 1.) {
        return s97_segment(p_, vec2f((-21.), (-49.)), vec2f((-16.8), (-39.)));
    }
    if (own_values[own_m.own_a + 4u].w == 2.) {
        return s97_segment(p_, vec2f(14., (-23.)), vec2f(25., (-8.)));
    }
    if (own_values[own_m.own_a + 4u].w == 3.) {
        return s97_segment(p_, vec2f((-7.), (-25.)), vec2f(7., (-20.)));
    }
    return s97_segment(p_, vec2f(6., (-5.)), vec2f(4., 11.));
}
fn own_face(in: Corner, front: bool, s: ptr<function, Surface>) {
    var diffuse = vec4f((*s).color / max(in.tint.rgb, vec3f(1e-4)), (*s).alpha);
    var normal = (*s).normal;
    var emit = (*s).emissive;
    var glint = vec3f(0.0);
    var skin_: vec3f = (diffuse.rgb * own_values[own_m.own_a + 0u].xyz);
    var f_: vec2f = (((own_in.uv.yx - vec2f(.2584, .453))) * 1000.);
    if (((abs(f_.x) < 47.) && (f_.y > (-51.))) && (f_.y < 42.)) {
        var x_: f32 = abs(f_.x);
        var tone_: f32 = dot(skin_, vec3f(.3, .5, .2));
        var cheek_: vec2f = vec2f((x_ - 22.), (f_.y + 16.));
        var flush_: f32 = (1. - smoothstep(.14, 1.24, length((cheek_ / vec2f(11., 8.)))));
        if (own_values[own_m.own_a + 1u].w == 5.) {
            skin_ *= mix(vec3f(1.), vec3f(1.17, .75, .77), vec3f(flush_));
        }
        if (own_values[own_m.own_a + 4u].xyz.r > 0.) {
            skin_ = mix(skin_, (own_values[own_m.own_a + 4u].xyz * ((.13 + (1.32 * tone_)))), vec3f((flush_ * .38)));
        }
        if (own_values[own_m.own_a + 3u].xyz.r > 0.) {
            var d_: f32 = length(vec2f((((x_ - 17.6)) / 9.4), ((((f_.y + 37.) + (.118 * ((x_ - 16.6))))) / 5.7)));
            skin_ = mix(skin_, (own_values[own_m.own_a + 3u].xyz * ((.49 + tone_))), vec3f((.86 * ((1. - smoothstep(.32, 1.12, d_))))));
        }
        if (((own_values[own_m.own_a + 2u].w > 0.) && (x_ > 7.)) && (x_ < 32.)) {
            var u_: f32 = (((x_ - 16.85)) / 7.6);
            var arc_: f32 = max(0., (1. - (u_ * u_)));
            var v_: f32 = ((f_.y + 33.45) + (.105 * ((x_ - 16.85))));
            var lid_: f32 = abs((v_ + (2.92 * arc_)));
            var width_: f32 = select(1.05, .58, (own_values[own_m.own_a + 2u].w == 1.));
            var mask_: f32 = (((1. - smoothstep((width_ * .45), (width_ + .54), lid_))) * ((1. - smoothstep(.79, 1.1, abs(u_)))));
            if ((own_values[own_m.own_a + 2u].w == 2.) || (own_values[own_m.own_a + 2u].w == 4.)) {
                var wing_: f32 = s97_segment(vec2f(x_, v_), vec2f(21., (-1.3)), vec2f(28., (-3.85)));
                if (own_values[own_m.own_a + 2u].w == 4.) {
                    wing_ = min(wing_, s97_segment(vec2f(x_, v_), vec2f(22., .55), vec2f(27., (-.72))));
                }
                mask_ = max(mask_, (1. - smoothstep(.15, clamp((1.19 - (.12 * ((x_ - 21.)))), .29, 1.19), wing_)));
            } else {
                if (own_values[own_m.own_a + 2u].w == 3.) {
                    var smoke_: f32 = min(lid_, abs((v_ - (2.4 * arc_))));
                    mask_ = max(mask_, (((1. - smoothstep(.14, 3.6, smoke_))) * ((1. - smoothstep(.75, 1.34, abs(u_))))));
                }
            }
            skin_ *= (1. - (mask_ * .945));
        }
        var lipWidth_: f32 = (1. - smoothstep(8., 10.1, x_));
        var bow_: f32 = (1.25 * exp((((-.22) * ((x_ - 3.))) * ((x_ - 3.)))));
        var edge_: f32 = (1. - smoothstep(.8, 1.05, length(vec2f((x_ / 10.), (((f_.y + bow_)) / (select(8.5, 6.9, (f_.y < 0.))))))));
        if (own_values[own_m.own_a + 1u].xyz.r > 0.) {
            skin_ = mix(skin_, (own_values[own_m.own_a + 1u].xyz * clamp((.35 + (tone_ * 2.2)), .1, 1.4)), vec3f((edge_ * .87)));
        }
        if ((own_values[own_m.own_a + 1u].w == 1.) || (own_values[own_m.own_a + 1u].w == 3.)) {
            var cell_: vec2f = (f_ * (select(.95, 1.24, (own_values[own_m.own_a + 1u].w == 1.))));
            var offset_: vec2f = vec2f(s97_grain(floor(cell_)), s97_grain((floor(cell_) + 37.)));
            var d_: f32 = length(((fract(cell_) - .12) - (.76 * offset_)));
            var band_: f32 = (((1. - smoothstep(3., 9., abs((f_.y + 19.))))) * ((1. - smoothstep(18., 30., x_))));
            if (own_values[own_m.own_a + 1u].w == 3.) {
                band_ = max(band_, flush_);
            }
            skin_ *= (1. - (((band_ * ((1. - smoothstep(.12, select(.39, .31, (own_values[own_m.own_a + 1u].w == 1.)), d_)))) * step(.43, s97_grain((floor(cell_) + .2)))) * .58));
        }
        if (own_values[own_m.own_a + 1u].w == 2.) {
            skin_ *= (.15 + (.85 * smoothstep(.54, .84, length((f_ - vec2f((-14.6), (-6.1)))))));
        }
        if (own_values[own_m.own_a + 1u].w == 4.) {
            var d_: f32 = min(length((f_ - vec2f(17., (-18.)))), min(length((f_ - vec2f((-12.), (-8.)))), length((f_ - vec2f(8., 12.)))));
            skin_ *= (.16 + (.84 * smoothstep(.53, .89, d_)));
        }
        if (own_values[own_m.own_a + 0u].w > 0.) {
            var side_: f32 = smoothstep(13., 26., x_);
            var alongJaw_: f32 = smoothstep((8. - (side_ * 14.)), (13. - (side_ * 14.)), f_.y);
            var upper_: f32 = ((lipWidth_ * smoothstep((-11.), (-8.), f_.y)) * ((1. - smoothstep((-6.), (-1.), f_.y))));
            var sides_: f32 = (((smoothstep(7., 10., x_) * ((1. - smoothstep(9., 12., x_)))) * smoothstep((-9.), (-3.), f_.y)) * ((1. - smoothstep(8., 15., f_.y))));
            var mask_: f32 = max(upper_, alongJaw_);
            if (own_values[own_m.own_a + 0u].w == 2.) {
                mask_ = upper_;
            }
            if (own_values[own_m.own_a + 0u].w == 3.) {
                var chin_: f32 = length(vec2f((x_ / 11.), (((f_.y - 14.)) / 14.)));
                mask_ = max(upper_, max(sides_, (alongJaw_ * ((1. - smoothstep(.7, 1.1, chin_))))));
            }
            if (own_values[own_m.own_a + 0u].w == 5.) {
                mask_ = smoothstep((15. - (side_ * 19.)), (19. - (side_ * 19.)), f_.y);
            }
            if (own_values[own_m.own_a + 0u].w == 6.) {
                mask_ = (1. - smoothstep(.64, 1., length(vec2f((x_ / 4.3), (((f_.y - 10.2)) / 5.)))));
            }
            if (own_values[own_m.own_a + 0u].w == 7.) {
                mask_ = ((smoothstep(27., 34., x_) * smoothstep((-31.), (-23.), f_.y)) * ((1. - smoothstep((-2.), 2.5, f_.y))));
            }
            mask_ *= ((((1. - edge_)) * ((1. - smoothstep(25., 34., f_.y)))) * ((1. - smoothstep(31., 39., x_))));
            var fuzz_: f32 = s97_grain(floor((f_ * 5.)));
            var density_: f32 = select(.94, .45, (own_values[own_m.own_a + 0u].w == 1.));
            skin_ = mix(skin_, (own_values[own_m.own_a + 2u].xyz * ((.42 + (fuzz_ * .92)))), vec3f(((mask_ * density_) * ((.6 + (.4 * fuzz_))))));
        }
        if (own_values[own_m.own_a + 3u].w > 0.) {
            var coverage_: f32 = (1. - smoothstep((-.12), .18, s97_mark(f_)));
            var pigment_: vec3f = select(vec3f(.007, .009, .022), vec3f(.49, .014, .034), (((own_values[own_m.own_a + 3u].w == 2.) || (own_values[own_m.own_a + 3u].w == 4.))));
            skin_ = mix(skin_, (pigment_ * ((.55 + tone_))), vec3f((coverage_ * .95)));
        }
        if (own_values[own_m.own_a + 4u].w > 0.) {
            var p_: vec2f = (f_ + vec2f((.12 * sin((f_.y * 1.31))), (.09 * sin((f_.x * .98)))));
            var line_: f32 = (1. - smoothstep(.18, .66, s97_crease(p_)));
            var ridge_: f32 = (1. - smoothstep(.15, .69, s97_crease((p_ + vec2f(.43, (-.35))))));
            skin_ = mix(skin_, ((skin_ * 1.31) + vec3f(.045, .025, .019)), vec3f((ridge_ * .93)));
            skin_ = mix(skin_, (skin_ * vec3f(.81, .41, .39)), vec3f((line_ * .79)));
        }
    }
    let t0 = skin_;
    diffuse.r = t0.x; diffuse.g = t0.y; diffuse.b = t0.z;
    diffuse = vec4f(diffuse.rgb * in.tint.rgb, diffuse.a);
    (*s).emissive = emit + glint;
    (*s).color = diffuse.rgb;
    (*s).alpha = diffuse.a;
    (*s).normal = normal;
}
fn s98_glassIn(col_in: f32, row_in: f32, mode_in: f32) -> vec4f {
    var col_ = col_in; var row_ = row_in; var mode_ = mode_in;
    if (row_ >= 7.0) {
        return vec4f(0.0);
    }
    if ((col_ == 5.0) && (mode_ == 2.0)) {
        return vec4f(12.0, 46.0, 232.0, 197.0);
    }
    if ((col_ < 1.0) || (col_ > 3.0)) {
        return vec4f(0.0);
    }
    var size_: vec2f = select((select(select(vec2f(86.0, 98.0), vec2f(173.0, 112.0), (col_ == 2.0)), vec2f(105.0, 112.0), (col_ == 1.0))), (select(select(vec2f(162.0, 157.0), vec2f(231.0, 197.0), (col_ == 2.0)), vec2f(207.0, 157.0), (col_ == 1.0))), (row_ >= 4.0));
    var top_: f32 = select(select(57.0, 65.0, (col_ == 3.0)), 28.0, (row_ >= 4.0));
    return vec4f(floor((((256.0 - size_.x)) * 0.5)), top_, size_);
}
fn s98_roomHash(p_in: vec3f) -> f32 {
    var p_ = p_in;
    return fract((sin(dot(p_, vec3f(12.9898, 78.233, 37.719))) * 43758.5453));
}
fn s98_roomBehind(p_in: vec3f, p1_in: vec3f, p2_in: vec3f, s1_in: vec2f, s2_in: vec2f, bay_in: vec2f, phase_in: f32, kind_in: f32) -> vec3f {
    var p_ = p_in; var p1_ = p1_in; var p2_ = p2_in; var s1_ = s1_in; var s2_ = s2_in; var bay_ = bay_in; var phase_ = phase_in; var kind_ = kind_in;
    var det_: f32 = ((s1_.x * s2_.y) - (s1_.y * s2_.x));
    if (abs(det_) < 1e-12) {
        return vec3f(0.05);
    }
    var across_: vec3f = ((((p1_ * s2_.y) - (p2_ * s1_.y))) / det_);
    var up_: vec3f = ((((p2_ * s1_.x) - (p1_ * s2_.x))) / det_);
    var out__: vec3f = normalize(cross(across_, up_));
    if (dot(out__, p_) > 0.0) {
        out__ = (-out__);
    }
    var ray_: vec3f = normalize(p_);
    var depth_: f32 = select(select(4.2, 5.5, (kind_ == 1.0)), 7.0, (kind_ == 2.0));
    var d_: vec3f = vec3f((dot(ray_, across_) / dot(across_, across_)), (dot(ray_, up_) / dot(up_, up_)), (max(1e-4, (-dot(ray_, out__))) / depth_));
    var o_: vec3f = vec3f(fract(own_in.uv), 0.0);
    var far_: vec3f = vec3f(select(((-o_.x) / min(d_.x, (-1e-6))), (((1.0 - o_.x)) / d_.x), (d_.x > 0.0)), select(((-o_.y) / min(d_.y, (-1e-6))), (((1.0 - o_.y)) / d_.y), (d_.y > 0.0)), (1.0 / d_.z));
    var t_: f32 = min(far_.x, min(far_.y, far_.z));
    var h_: vec3f = (o_ + (d_ * t_));
    var seed_: f32 = s98_roomHash(vec3f(bay_, phase_));
    var wall_: vec3f = select(mix(vec3f(0.62, 0.55, 0.45), vec3f(0.48, 0.52, 0.5), vec3f(fract((seed_ * 7.1)))), mix(vec3f(0.55, 0.56, 0.55), vec3f(0.62, 0.6, 0.55), vec3f(seed_)), (kind_ == 1.0));
    var floor__: vec3f = select(vec3f(0.33, 0.33, 0.31), mix(vec3f(0.3, 0.19, 0.11), vec3f(0.42, 0.36, 0.3), vec3f(fract((seed_ * 3.7)))), (kind_ == 0.0));
    var ceiling_: vec3f = vec3f(0.7, 0.69, 0.66);
    var c_: vec3f;
    var near_: vec3f = min(h_, (1.0 - h_));
    var edge_: f32;
    if (t_ == far_.z) {
        edge_ = min(near_.x, near_.y);
        c_ = wall_;
        var q_: vec2f = h_.xy;
        if (kind_ == 2.0) {
            var shelf_: f32 = (step(0.18, q_.y) * step(q_.y, 0.78));
            var band_: f32 = fract((q_.y * 5.0));
            var goods_: vec3f = mix(vec3f(0.6, 0.25, 0.2), vec3f(0.2, 0.35, 0.55), vec3f(s98_roomHash(vec3f(floor((q_ * vec2f(14.0, 5.0))), seed_))));
            c_ = mix(c_, select(goods_, vec3f(0.25), (band_ < 0.18)), vec3f(shelf_));
        } else {
            if (kind_ == 1.0) {
                var desk_: f32 = (step(0.2, q_.y) * step(q_.y, 0.3));
                var screen_: f32 = (((step(0.3, q_.y) * step(q_.y, 0.42)) * step(0.25, fract((q_.x * 3.0)))) * step(fract((q_.x * 3.0)), 0.65));
                c_ = mix(c_, vec3f(0.35, 0.3, 0.25), vec3f(desk_));
                c_ = mix(c_, vec3f(0.08, 0.09, 0.1), vec3f(screen_));
            } else {
                var left_: f32 = (0.12 + (0.3 * fract((seed_ * 5.3))));
                var sofa_: f32 = ((step(left_, q_.x) * step(q_.x, (left_ + 0.45))) * step(q_.y, 0.28));
                var frame_: f32 = (((step(0.42, q_.x) * step(q_.x, 0.62)) * step(0.48, q_.y)) * step(q_.y, 0.68));
                var cloth_: vec3f = mix(vec3f(0.25, 0.3, 0.38), vec3f(0.45, 0.32, 0.22), vec3f(fract((seed_ * 11.0))));
                c_ = mix(c_, cloth_, vec3f(sofa_));
                c_ = mix(c_, vec3f(0.2, 0.22, 0.2), vec3f(frame_));
            }
        }
    } else {
        if (t_ == far_.x) {
            edge_ = min(near_.y, (1.0 - h_.z));
            c_ = (wall_ * 0.82);
        } else {
            if (d_.y < 0.0) {
                edge_ = min(near_.x, (1.0 - h_.z));
                c_ = floor__;
            } else {
                edge_ = min(near_.x, (1.0 - h_.z));
                c_ = ceiling_;
                if (kind_ != 0.0) {
                    c_ = mix(c_, vec3f(0.95), vec3f((step(0.4, fract((h_.z * 2.0))) * step(abs((h_.x - 0.5)), 0.12))));
                }
            }
        }
    }
    var corner_: f32 = smoothstep(0.0, 0.15, edge_);
    return ((c_ * ((0.38 + (0.27 * corner_)))) * ((1.0 - (0.3 * h_.z))));
}
fn own_city(in: Corner, front: bool, s: ptr<function, Surface>) {
    var diffuse = own_m.color;
    var normal = (*s).normal;
    var emit = (*s).emissive;
    var glint = vec3f(0.0);
    let to_eye = view.eye - in.world;
    let e = round(in.extra);
    let facade = vec4f(e.x % 8.0, e.y, floor(e.x / 8.0) + 8.0 * e.z, e.w - 1.0);
    var bay_: vec2f = floor(own_in.uv);
    var local_: vec2f = fract(own_in.uv);
    var row_: f32 = facade.x;
    var floors_: f32 = facade.y;
    var mode_: f32 = mod1(facade.z, 8.0);
    var phase_: f32 = floor((facade.z / 8.0));
    var col_: f32 = 0.0;
    var shade_: f32 = 1.0;
    if (mode_ == 4.0) {
        col_ = row_;
        row_ = 7.0;
    } else {
        if (bay_.y < 0.0) {
            col_ = 7.0;
            shade_ = 0.75;
        } else {
            var ground_: bool = (bay_.y == 0.0);
            var entry_: bool = (ground_ && (bay_.x == facade.w));
            var gable_: bool = (bay_.y >= floors_);
            if (entry_ && (mode_ == 3.0)) {
                col_ = select(6.0, 5.0, (row_ == 2.0));
                row_ = 7.0;
            } else {
                if entry_ {
                    col_ = select(4.0, 6.0, (mode_ == 2.0));
                } else {
                    if ((mode_ == 2.0) && ground_) {
                        col_ = 5.0;
                    } else {
                        if (!gable_ && (((mode_ == 1.0) || (mode_ == 2.0)))) {
                            var pattern_: f32 = mod1((bay_.x + phase_), 5.0);
                            col_ = select(select(3.0, 2.0, (pattern_ < 4.0)), 1.0, (pattern_ < 2.0));
                            if (((row_ < 4.0) && !ground_) && (col_ == 2.0)) {
                                col_ = 1.0;
                            }
                            if ((row_ >= 4.0) && (pattern_ < 1.0)) {
                                col_ = 3.0;
                            }
                            shade_ *= (0.94 + (0.06 * fract((((phase_ * .39) + (bay_.x * .63)) + (bay_.y * .37)))));
                        }
                    }
                }
            }
            if ((gable_ && (row_ < 4.0)) && (mod1(phase_, 3.0) < 1.0)) {
                row_ = 2.0;
            }
            if (((ground_ && !entry_) && (mode_ != 2.0)) && (local_.y < .085)) {
                col_ = 7.0;
            }
            var edge_: f32 = (floors_ - own_in.uv.y);
            if !gable_ {
                shade_ *= mix(.60, 1.0, smoothstep(.023, .16, edge_));
                if (edge_ < .034) {
                    row_ = 7.0;
                    col_ = 7.0;
                    shade_ = 1.12;
                }
            }
            shade_ *= mix(.70, 1.0, smoothstep(.0, .25, own_in.uv.y));
        }
    }
    var uvCell_: vec2f = (((((vec2f(col_, row_) * 256.0) + 5.0) + (vec2f(local_.x, (1.0 - local_.y)) * 246.0))) / 2048.0);
    var deriv_: vec2f = (vec2f(246.0, (-246.0)) / 2048.0);
    var dx_: vec2f = (dpdx(own_in.uv) * deriv_);
    var dy_: vec2f = (dpdy(own_in.uv) * deriv_);
    var ink_: vec4f = read_texture(own_m.color_texture, uvCell_, dx_, dy_);
    var face_: vec3f = ink_.rgb;
    var eyeAt_: vec3f = (-to_eye);
    var eyeX_: vec3f = dpdx(eyeAt_);
    var eyeY_: vec3f = dpdy(eyeAt_);
    var uvX_: vec2f = dpdx(own_in.uv);
    var uvY_: vec2f = dpdy(own_in.uv);
    var pane_: vec4f = s98_glassIn(col_, row_, mode_);
    if (pane_.z > 0.0) {
        var px_: vec2f = vec2f((5.0 + (local_.x * 246.0)), (5.0 + (((1.0 - local_.y)) * 246.0)));
        var inside_: vec2f = (((px_ - pane_.xy)) / pane_.zw);
        var lum_: f32 = dot(ink_.rgb, vec3f(0.299, 0.587, 0.114));
        var glass_: f32 = ((step(0.0, min(inside_.x, inside_.y)) * step(max(inside_.x, inside_.y), 1.0)) * (1.0 - smoothstep(0.2, 0.42, lum_)));
        if (glass_ > 0.0) {
            var kind_: f32 = select(select(0.0, 1.0, (row_ >= 4.0)), 2.0, (col_ == 5.0));
            var room_: vec3f = s98_roomBehind(eyeAt_, eyeX_, eyeY_, uvX_, uvY_, bay_, phase_, kind_);
            face_ = mix(ink_.rgb, ((room_ * 0.6) + (ink_.rgb * 0.35)), vec3f(glass_));
        }
    }
    let t0 = diffuse.rgb * (face_ * shade_);
    diffuse.r = t0.x; diffuse.g = t0.y; diffuse.b = t0.z;
    diffuse = vec4f(diffuse.rgb * in.tint.rgb, diffuse.a);
    (*s).emissive = emit + glint;
    (*s).color = diffuse.rgb;
    (*s).alpha = diffuse.a;
    (*s).normal = normal;
}
fn own_busDisplay(in: Corner, front: bool, s: ptr<function, Surface>) {
    var diffuse = vec4f((*s).color / max(in.tint.rgb, vec3f(1e-4)), (*s).alpha);
    var normal = (*s).normal;
    var emit = (*s).emissive;
    var glint = vec3f(0.0);
    (*s).occlusion = 1.0;
    (*s).metalness = own_m.metalness;
    (*s).roughness = own_m.roughness;
    if (in.extra.x > .5) {
        var panel_: vec2f = ((((own_in.uv * 1024.) - vec2f(18., 120.))) / vec2f(560., 103.));
        var led_: f32 = sampled(own_m.surface_texture, panel_).r;
        let t0 = mix(vec3f(.006, .011, .018), vec3f(.95, .99, .98), vec3f(led_));
        diffuse.r = t0.x; diffuse.g = t0.y; diffuse.b = t0.z;
        emit = ((own_m.emissive * led_) * 1.23);
    }
    diffuse = vec4f(diffuse.rgb * in.tint.rgb, diffuse.a);
    (*s).emissive = emit + glint;
    (*s).color = diffuse.rgb;
    (*s).alpha = diffuse.a;
    (*s).normal = normal;
}
fn own_fenceBand(in: Corner, front: bool, s: ptr<function, Surface>) {
    var diffuse = own_m.color;
    var normal = (*s).normal;
    var emit = (*s).emissive;
    var glint = vec3f(0.0);
    diffuse *= sampled(own_m.color_texture, (own_in.uv + vec2f(0., in.tint.a)));
    diffuse = vec4f(diffuse.rgb * in.tint.rgb, diffuse.a);
    (*s).emissive = emit + glint;
    (*s).color = diffuse.rgb;
    (*s).alpha = diffuse.a;
    (*s).normal = normal;
}

fn own_shading(material: Material, in: Corner, front: bool, s: ptr<function, Surface>) {
    own_m = material;
    own_in = in;
    switch material.own {
        case 1u: { own_glazing(in, front, s); }
        case 2u: { own_vision(in, front, s); }
        case 3u: { own_visionFrit(in, front, s); }
        case 4u: { own_hallFloor(in, front, s); }
        case 5u: { own_printedGlass(in, front, s); }
        case 6u: { own_redPavers(in, front, s); }
        case 7u: { own_basin(in, front, s); }
        case 8u: { own_quarry(in, front, s); }
        case 9u: { own_fascia(in, front, s); }
        case 10u: { own_serviceAsphalt(in, front, s); }
        case 11u: { own_grass(in, front, s); }
        case 12u: { own_verge(in, front, s); }
        case 13u: { own_splitface(in, front, s); }
        case 14u: { own_eastColumn(in, front, s); }
        case 15u: { own_honedColumn(in, front, s); }
        case 16u: { own_computerColumn(in, front, s); }
        case 17u: { own_goldenBrick(in, front, s); }
        case 18u: { own_serviceBrick(in, front, s); }
        case 19u: { own_ivoryBrick(in, front, s); }
        case 20u: { own_palePrecast(in, front, s); }
        case 21u: { own_workshopBrick(in, front, s); }
        case 22u: { own_computerBrick(in, front, s); }
        case 23u: { own_tunnelTile(in, front, s); }
        case 24u: { own_paintedBlock(in, front, s); }
        case 25u: { own_hollowCore(in, front, s); }
        case 26u: { own_corrugated(in, front, s); }
        case 27u: { own_officeBlinds(in, front, s); }
        case 28u: { own_studdedRubber(in, front, s); }
        case 29u: { own_staggeredSlate(in, front, s); }
        case 30u: { own_cascade(in, front, s); }
        case 31u: { own_kitchenTile(in, front, s); }
        case 32u: { own_towerPanel(in, front, s); }
        case 33u: { own_weathered(in, front, s); }
        case 34u: { own_rill(in, front, s); }
        case 35u: { own_ripples(in, front, s); }
        case 36u: { own_cpaMark(in, front, s); }
        case 37u: { own_print(in, front, s); }
        case 38u: { own_financeWeave(in, front, s); }
        case 39u: { own_cubeWeave(in, front, s); }
        case 40u: { own_deckWeave(in, front, s); }
        case 41u: { own_battens(in, front, s); }
        case 42u: { own_blockwork(in, front, s); }
        case 43u: { own_limestone(in, front, s); }
        case 44u: { own_webbing(in, front, s); }
        case 45u: { own_perforations(in, front, s); }
        case 46u: { own_ivoryStone(in, front, s); }
        case 47u: { own_iconBrick(in, front, s); }
        case 48u: { own_maple(in, front, s); }
        case 49u: { own_poolWater(in, front, s); }
        case 50u: { own_graphiteFloor(in, front, s); }
        case 51u: { own_workshopVinyl(in, front, s); }
        case 52u: { own_acousticTile(in, front, s); }
        case 53u: { own_loopCarpet(in, front, s); }
        case 54u: { own_quadBrick(in, front, s); }
        case 55u: { own_interlock(in, front, s); }
        case 56u: { own_pouredFloor(in, front, s); }
        case 57u: { own_clearPrint(in, front, s); }
        case 58u: { own_twoSidedFlag(in, front, s); }
        case 59u: { own_formedConcrete(in, front, s); }
        case 60u: { own_ribbon(in, front, s); }
        case 61u: { own_fabric(in, front, s); }
        case 62u: { own_mcBrick(in, front, s); }
        case 63u: { own_boards(in, front, s); }
        case 64u: { own_ribbedMetal(in, front, s); }
        case 65u: { own_joints(in, front, s); }
        case 66u: { own_wcriShingle(in, front, s); }
        case 67u: { own_plazaSiding(in, front, s); }
        case 68u: { own_plazaShingle(in, front, s); }
        case 69u: { own_plazaDiamond(in, front, s); }
        case 70u: { own_plazaCubes(in, front, s); }
        case 71u: { own_plazaStripes(in, front, s); }
        case 72u: { own_plazaStone(in, front, s); }
        case 73u: { own_plazaFieldstone(in, front, s); }
        case 74u: { own_plazaTile(in, front, s); }
        case 75u: { own_plazaGreyTile(in, front, s); }
        case 76u: { own_courtBlock(in, front, s); }
        case 77u: { own_courtTimber(in, front, s); }
        case 78u: { own_courtMosaic(in, front, s); }
        case 79u: { own_courtPaint(in, front, s); }
        case 80u: { own_westBoards(in, front, s); }
        case 81u: { own_westBroom(in, front, s); }
        case 82u: { own_westCeramic(in, front, s); }
        case 83u: { own_westDamask(in, front, s); }
        case 84u: { own_westTile(in, front, s); }
        case 85u: { own_westLeaves(in, front, s); }
        case 86u: { own_phoSheet(in, front, s); }
        case 87u: { own_phoSilk(in, front, s); }
        case 88u: { own_phoCork(in, front, s); }
        case 89u: { own_phoLaminate(in, front, s); }
        case 90u: { own_phoSlabs(in, front, s); }
        case 91u: { own_phoFilm(in, front, s); }
        case 92u: { own_walkerCloth(in, front, s); }
        case 93u: { own_walkerHair(in, front, s); }
        case 95u: { own_outfit(in, front, s); }
        case 96u: { own_details(in, front, s); }
        case 97u: { own_face(in, front, s); }
        case 98u: { own_city(in, front, s); }
        case 99u: { own_busDisplay(in, front, s); }
        case 100u: { own_fenceBand(in, front, s); }
        case 94u: { if in.uv.y < 0.6666 { (*s).normal = normalize(in.normal); } }
        case 102u: { own_flag(in, front, s); }
        case 103u: { own_jet(in, s); }
        case 104u: { own_puff(in, s); }
        case 105u: { (*s).alpha *= select(0.0, 1.0, length(in.uv - 0.5) < 0.5); }
        default: {}
    }
}
